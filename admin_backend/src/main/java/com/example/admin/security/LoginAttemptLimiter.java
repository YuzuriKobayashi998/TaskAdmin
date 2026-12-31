package com.example.admin.security;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

/**
 * ログインの連続失敗をユーザーごとに数え、上限に達したら一定時間止める。
 * 回数はメモリに持つので、APIを再起動すると0に戻る。
 * APIを複数台で動かす場合は、DBなど共有の場所に移す必要がある。
 */
@Component
public class LoginAttemptLimiter {

    static final int MAX_FAILURES = 5;
    static final Duration LOCK_TIME = Duration.ofMinutes(15);

    private record Attempts(int count, Instant expiresAt) {
    }

    private final ConcurrentHashMap<Long, Attempts> attemptsByUserId = new ConcurrentHashMap<>();
    private final Clock clock;

    public LoginAttemptLimiter() {
        this(Clock.systemUTC());
    }

    LoginAttemptLimiter(Clock clock) {
        this.clock = clock;
    }

    /**
     * パスワードを確認する前に呼ぶ。試してよければ1回分を数えて Duration.ZERO を返し、
     * 停止中なら再開までの残り時間を返す。
     * 確認の後に数えると、同時に大量に送られたときに上限を超えて試せてしまう。
     */
    public Duration tryAttempt(Long userId) {
        Instant now = clock.instant();
        Duration[] wait = { Duration.ZERO };
        attemptsByUserId.compute(userId, (id, current) -> {
            if (current == null || !now.isBefore(current.expiresAt())) {
                return new Attempts(1, now.plus(LOCK_TIME));
            }
            if (current.count() >= MAX_FAILURES) {
                wait[0] = Duration.between(now, current.expiresAt());
                return current;
            }
            return new Attempts(current.count() + 1, now.plus(LOCK_TIME));
        });
        return wait[0];
    }

    /** ログインに成功したら、数えた回数を消す */
    public void reset(Long userId) {
        attemptsByUserId.remove(userId);
    }
}
