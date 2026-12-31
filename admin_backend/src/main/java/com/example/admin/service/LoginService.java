package com.example.admin.service;

import java.time.Duration;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.admin.dto.user.LoginRequest;
import com.example.admin.dto.user.UserResponse;
import com.example.admin.repository.UserRepository;
import com.example.admin.repository.entity.User;
import com.example.admin.security.JwtUtil;
import com.example.admin.security.LoginAttemptLimiter;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LoginService {
	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtUtil jwtUtil;
	private final LoginAttemptLimiter loginAttemptLimiter;
	
	private UserResponse convertToResponse(User user) {
		UserResponse userResponse = new UserResponse();
		userResponse.setId(user.getId());
		userResponse.setName(user.getName());
		return userResponse;
	}
	
	public UserResponse login(LoginRequest request) {
	    User user = userRepository.findByNameAndDeletedFalse(request.getName())
	            .orElseThrow(() -> new ResponseStatusException(
	                    HttpStatus.UNAUTHORIZED,
	                    "ユーザー名またはパスワードが違います"
	            ));
	    //連続で失敗しているユーザーは、正しいパスワードでも一定時間ログインさせない
	    Duration wait = loginAttemptLimiter.tryAttempt(user.getId());
	    if (!wait.isZero()) {
	        //1分未満の端数は切り上げて表示する
	        long minutes = wait.plusSeconds(59).toMinutes();
	        throw new ResponseStatusException(
	                HttpStatus.TOO_MANY_REQUESTS,
	                "ログインの失敗が続いたため、一時的に停止しています。約" + minutes + "分後にもう一度お試しください"
	        );
	    }
	    if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
	        throw new ResponseStatusException(
	                HttpStatus.UNAUTHORIZED,
	                "ユーザー名またはパスワードが違います"
	        );
	    }
        loginAttemptLimiter.reset(user.getId());
        UserResponse response = convertToResponse(user);
        //JwtUtilを使ってJWTトークンを生成し、レスポンスにセットする
        response.setToken(jwtUtil.generateToken(user.getName()));
        return response;
	}
}