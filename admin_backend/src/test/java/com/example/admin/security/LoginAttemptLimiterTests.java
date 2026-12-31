package com.example.admin.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.stream.IntStream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class LoginAttemptLimiterTests {

	private static final Long USER_ID = 1L;
	private static final Instant START = Instant.parse("2027-01-01T00:00:00Z");

	private final Clock clock = mock(Clock.class);
	private final LoginAttemptLimiter limiter = new LoginAttemptLimiter(clock);

	@BeforeEach
	void setUp() {
		when(clock.instant()).thenReturn(START);
	}

	private void attempt(int times) {
		for (int i = 0; i < times; i++) {
			assertThat(limiter.tryAttempt(USER_ID)).isZero();
		}
	}

	@Test
	void 五回続けて失敗すると十五分止まる() {
		attempt(5);
		assertThat(limiter.tryAttempt(USER_ID)).isEqualTo(Duration.ofMinutes(15));

		//停止中に試しても、停止時間は延びない
		when(clock.instant()).thenReturn(START.plus(Duration.ofMinutes(10)));
		assertThat(limiter.tryAttempt(USER_ID)).isEqualTo(Duration.ofMinutes(5));

		when(clock.instant()).thenReturn(START.plus(Duration.ofMinutes(15)));
		attempt(5);
		assertThat(limiter.tryAttempt(USER_ID)).isPositive();
	}

	@Test
	void 成功すると回数が消える() {
		attempt(4);
		limiter.reset(USER_ID);
		attempt(5);
	}

	@Test
	void 他のユーザーには影響しない() {
		attempt(5);
		assertThat(limiter.tryAttempt(2L)).isZero();
	}

	@Test
	void 同時に試しても上限を超えない() {
		long allowed = IntStream.range(0, 1000).parallel()
				.filter(i -> limiter.tryAttempt(USER_ID).isZero())
				.count();
		assertThat(allowed).isEqualTo(5);
	}
}
