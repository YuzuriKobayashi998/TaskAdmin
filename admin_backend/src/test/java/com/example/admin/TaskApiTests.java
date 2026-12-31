package com.example.admin;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("カテゴリとタスク")
class TaskApiTests extends ApiTestBase {

	@Test
	@DisplayName("作ったタスクが一覧に出て、編集と完了の切り替えができる")
	void taskLifecycle() throws Exception {
		String token = registerAndLogin("tanaka1");
		long categoryId = createCategory(token, "仕事");
		long taskId = createTask(token, categoryId, "資料作成");

		send(get("/tasks/readAll/" + categoryId), token, null)
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(1)))
				.andExpect(jsonPath("$[0].title").value("資料作成"))
				.andExpect(jsonPath("$[0].isFinished").value(false))
				.andExpect(jsonPath("$[0].taskCategory.title").value("仕事"));

		send(put("/tasks/" + taskId), token, Map.of("title", "資料の修正", "priority", 3))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.title").value("資料の修正"))
				.andExpect(jsonPath("$.priority").value(3));

		send(patch("/tasks/finish/" + taskId), token, null).andExpect(jsonPath("$.isFinished").value(true));
		send(patch("/tasks/finish/" + taskId), token, null).andExpect(jsonPath("$.isFinished").value(false));

		send(delete("/tasks/" + taskId), token, null).andExpect(status().isOk());
		send(get("/tasks/" + taskId), token, null).andExpect(status().isNotFound());
	}

	@Test
	@DisplayName("カテゴリを削除すると、中のタスクも消える")
	void deleteCategoryWithTasks() throws Exception {
		String token = registerAndLogin("tanaka1");
		long categoryId = createCategory(token, "仕事");
		createTask(token, categoryId, "資料作成");

		send(delete("/task-category/" + categoryId), token, null).andExpect(status().isOk());

		send(get("/task-category"), token, null).andExpect(jsonPath("$", empty()));
		send(get("/tasks"), token, null).andExpect(jsonPath("$", empty()));
	}

	@Test
	@DisplayName("終了日が開始日より前のタスクは作れない")
	void endBeforeStart() throws Exception {
		String token = registerAndLogin("tanaka1");
		long categoryId = createCategory(token, "仕事");

		send(post("/tasks"), token, taskBody(categoryId, "資料作成", today().plusDays(7), today().plusDays(3)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").value("終了日は開始日以降を入力してください"));
	}

	@Test
	@DisplayName("過去の日付では作れないが、期限を過ぎたタスクの編集はできる")
	void pastDates() throws Exception {
		String token = registerAndLogin("tanaka1");
		long categoryId = createCategory(token, "仕事");

		send(post("/tasks"), token, taskBody(categoryId, "資料作成", today().minusDays(9), today().minusDays(5)))
				.andExpect(status().isBadRequest());

		long taskId = createTask(token, categoryId, "資料作成");
		send(put("/tasks/" + taskId), token, Map.of(
				"startDate", today().minusDays(9).toString(),
				"endDate", today().minusDays(5).toString()))
				.andExpect(status().isOk());
	}

	@Test
	@DisplayName("他の人のカテゴリとタスクは、見ることも変えることもできない")
	void otherUsersData() throws Exception {
		String owner = registerAndLogin("tanaka1");
		long categoryId = createCategory(owner, "仕事");
		long taskId = createTask(owner, categoryId, "資料作成");
		String other = registerAndLogin("suzuki1");

		send(get("/tasks"), other, null).andExpect(jsonPath("$", empty()));
		send(get("/task-category"), other, null).andExpect(jsonPath("$", empty()));
		send(get("/tasks/readAll/" + categoryId), other, null).andExpect(jsonPath("$", empty()));

		send(get("/tasks/" + taskId), other, null).andExpect(status().isNotFound());
		send(put("/tasks/" + taskId), other, Map.of("title", "書き換え")).andExpect(status().isNotFound());
		send(patch("/tasks/finish/" + taskId), other, null).andExpect(status().isNotFound());
		send(delete("/tasks/" + taskId), other, null).andExpect(status().isNotFound());
		send(get("/task-category/" + categoryId), other, null).andExpect(status().isNotFound());
		send(delete("/task-category/" + categoryId), other, null).andExpect(status().isNotFound());
		send(post("/tasks"), other, taskBody(categoryId, "割り込み", today().plusDays(1), today().plusDays(2)))
				.andExpect(status().isNotFound());

		send(get("/tasks/" + taskId), owner, null).andExpect(jsonPath("$.title").value("資料作成"));
	}
}
