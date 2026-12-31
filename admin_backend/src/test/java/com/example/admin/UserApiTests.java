package com.example.admin;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

@DisplayName("ユーザー登録とログイン")
class UserApiTests extends ApiTestBase {

	@Test
	@DisplayName("登録してログインすると、自分の情報を取得できる")
	void registerLoginAndMypage() throws Exception {
		String token = registerAndLogin("tanaka1");

		send(get("/users/mypage"), token, null)
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name").value("tanaka1"))
				.andExpect(jsonPath("$.password").doesNotExist());
	}

	@Test
	@DisplayName("使われているユーザー名では登録できない")
	void duplicateName() throws Exception {
		register("tanaka1", PASSWORD).andExpect(status().isOk());

		register("tanaka1", "different2")
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.message").value("このユーザー名は既に使われています"));
	}

	@ParameterizedTest(name = "名前={0} パスワード={1}")
	@CsvSource({ "short,password1", "tanaka1,pass1", "tanaka1,passwordonly", "tanaka1,12345678" })
	@DisplayName("決まりに合わない名前とパスワードでは登録できない")
	void invalidRegistration(String name, String password) throws Exception {
		register(name, password)
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message", not(emptyOrNullString())));
	}

	@Test
	@DisplayName("ユーザー名の有無を知られないよう、ログインの失敗はどちらも同じ応答にする")
	void loginFailure() throws Exception {
		register("tanaka1", PASSWORD).andExpect(status().isOk());

		for (String name : new String[] { "tanaka1", "nobody1" }) {
			login(name, "wrongpass1")
					.andExpect(status().isUnauthorized())
					.andExpect(jsonPath("$.message").value("ユーザー名またはパスワードが違います"));
		}
	}

	@Test
	@DisplayName("トークンがない、または改ざんされていると401になる")
	void unauthorized() throws Exception {
		String token = registerAndLogin("tanaka1");
		String[] parts = token.split("\\.");
		String forged = parts[0] + "." + parts[1] + "." + "A".repeat(parts[2].length());

		send(get("/users/mypage"), null, null).andExpect(status().isUnauthorized());
		send(get("/users/mypage"), forged, null).andExpect(status().isUnauthorized());
		send(get("/tasks"), null, null).andExpect(status().isUnauthorized());
		send(get("/task-category"), null, null).andExpect(status().isUnauthorized());
	}

	@Test
	@DisplayName("パスワードを変更すると、新しいパスワードだけでログインできる")
	void changePassword() throws Exception {
		String token = registerAndLogin("tanaka1");

		send(put("/users/mypage"), token, Map.of("name", "tanaka1", "password", "newpass99"))
				.andExpect(status().isOk());

		login("tanaka1", PASSWORD).andExpect(status().isUnauthorized());
		login("tanaka1", "newpass99").andExpect(status().isOk());
	}

	@Test
	@DisplayName("退会すると、ログインも前のトークンの利用もできない")
	void deleteUser() throws Exception {
		String token = registerAndLogin("tanaka1");

		send(delete("/users/mypage"), token, null).andExpect(status().isOk());

		login("tanaka1", PASSWORD).andExpect(status().isUnauthorized());
		send(get("/users/mypage"), token, null).andExpect(status().isUnauthorized());
	}
}
