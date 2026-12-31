package com.example.admin;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * APIテストの共通処理。画面と同じように、HTTPのリクエストを送って結果を確かめる。
 * Transactionalを付けているので、テストで作ったデータは1件ごとに取り消される。
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
abstract class ApiTestBase {
	static final String PASSWORD = "password1";

	@Autowired
	MockMvc mockMvc;

	@Autowired
	ObjectMapper objectMapper;

	/** 今日。日付をまたぐ瞬間に実行しても失敗しないよう、期限には十分先の日付を使うこと */
	static LocalDate today() {
		return LocalDate.now(ZoneId.systemDefault());
	}

	/** tokenがnullなら未ログインとして送る */
	ResultActions send(MockHttpServletRequestBuilder request, String token, Object body) throws Exception {
		if (token != null) {
			request.header("Authorization", "Bearer " + token);
		}
		if (body != null) {
			request.contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(body));
		}
		return mockMvc.perform(request);
	}

	JsonNode json(ResultActions result) throws Exception {
		return objectMapper.readTree(result.andReturn().getResponse().getContentAsByteArray());
	}

	ResultActions register(String name, String password) throws Exception {
		return send(post("/users"), null, Map.of("name", name, "password", password));
	}

	ResultActions login(String name, String password) throws Exception {
		return send(post("/auth/login"), null, Map.of("name", name, "password", password));
	}

	/** ユーザーを登録してログインし、トークンを返す */
	String registerAndLogin(String name) throws Exception {
		register(name, PASSWORD).andExpect(status().isOk());
		return json(login(name, PASSWORD).andExpect(status().isOk())).get("token").asText();
	}

	long createCategory(String token, String title) throws Exception {
		Map<String, Object> body = Map.of(
				"title", title,
				"description", "説明",
				"isFinished", false,
				"dueDate", today().plusDays(30).toString());
		return json(send(post("/task-category"), token, body).andExpect(status().isOk())).get("id").asLong();
	}

	Map<String, Object> taskBody(long categoryId, String title, LocalDate start, LocalDate end) {
		return Map.of(
				"title", title,
				"startDate", start.toString(),
				"endDate", end.toString(),
				"priority", 2,
				"isFinished", false,
				"taskCategoryId", categoryId);
	}

	long createTask(String token, long categoryId, String title) throws Exception {
		Map<String, Object> body = taskBody(categoryId, title, today().plusDays(1), today().plusDays(7));
		return json(send(post("/tasks"), token, body).andExpect(status().isOk())).get("id").asLong();
	}
}
