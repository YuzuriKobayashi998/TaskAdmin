package com.example.admin.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowableOfType;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import com.example.admin.dto.user.LoginRequest;
import com.example.admin.repository.UserRepository;
import com.example.admin.repository.entity.User;
import com.example.admin.security.JwtUtil;
import com.example.admin.security.LoginAttemptLimiter;

class LoginServiceTests {

	private final UserRepository userRepository = mock(UserRepository.class);
	private final JwtUtil jwtUtil = mock(JwtUtil.class);
	private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(4);
	private final LoginService loginService =
			new LoginService(userRepository, passwordEncoder, jwtUtil, new LoginAttemptLimiter());

	@BeforeEach
	void setUp() {
		User user = new User();
		user.setId(1L);
		user.setName("alice");
		user.setPassword(passwordEncoder.encode("correct"));
		//MySQLは大文字と小文字を区別しないので、どの書き方でも同じユーザーが見つかる
		when(userRepository.findByNameAndDeletedFalse(anyString())).thenReturn(Optional.of(user));
		when(jwtUtil.generateToken("alice")).thenReturn("token");
	}

	private LoginRequest request(String name, String password) {
		LoginRequest request = new LoginRequest();
		request.setName(name);
		request.setPassword(password);
		return request;
	}

	private ResponseStatusException loginError(String name, String password) {
		return catchThrowableOfType(ResponseStatusException.class,
				() -> loginService.login(request(name, password)));
	}

	@Test
	void 失敗が続くと正しいパスワードでも止まる() {
		//名前の書き方を変えても、同じユーザーの失敗として数える
		for (String name : new String[] { "alice", "Alice", "ALICE", "aLice", "alicE" }) {
			assertThat(loginError(name, "wrong").getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
		}
		ResponseStatusException error = loginError("alice", "correct");
		assertThat(error.getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
		assertThat(error.getReason()).contains("約15分後");
	}

	@Test
	void 五回目までに成功すれば回数が戻る() {
		for (int round = 0; round < 2; round++) {
			for (int i = 0; i < 4; i++) {
				assertThat(loginError("alice", "wrong").getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
			}
			assertThat(loginService.login(request("alice", "correct")).getToken()).isEqualTo("token");
		}
	}
}
