package com.example.admin.exception;

import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {

	//ステータスとメッセージをJSONで返す（フロントはmessageを画面に表示する）
	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<Map<String, String>> handleResponseStatus(ResponseStatusException e) {
		String message = e.getReason() == null ? "エラーが発生しました" : e.getReason();
		return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", message));
	}

	//@Validの入力チェックに引っかかったとき
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException e) {
		String message = e.getBindingResult().getAllErrors().stream()
				.map(error -> error.getDefaultMessage())
				.distinct()
				.collect(Collectors.joining("\n"));
		return ResponseEntity.badRequest().body(Map.of("message", message));
	}
}
