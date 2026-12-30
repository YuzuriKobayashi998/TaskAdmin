
import { UserCreateRequest } from "../types/user";
import { UserUpdateRequest } from "../types/user";
import { UserResponse } from "../types/user";

import { API_BASE_URL, fetchWithAuth, getErrorMessage } from "./apiBase";

const API_URL = `${API_BASE_URL}/users`;

export async function getMyUser(token: string): Promise<UserResponse> {
  const response = await fetchWithAuth(`${API_URL}/mypage`, token);

  if(!response.ok) {
    throw new Error(await getErrorMessage(response, "ユーザー情報の取得に失敗しました"))
  }

  return response.json();
}

export async function createUser(user: UserCreateRequest):Promise<UserResponse> {
  const response = await fetch(`${API_URL}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(user),
  });
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "ユーザー登録に失敗しました"));
  }
  return response.json();
}

export async function updateUser(
  user: UserUpdateRequest,
  token: string
):Promise<UserResponse> {
  const response = await fetchWithAuth(`${API_URL}/mypage`, token, {
    method: "PUT",
    headers: {
        //json形式で送りますよの宣言
      "Content-Type": "application/json",
    },
    //UserUpdateRequestで書いたメソッドの中身をバックエンドに送る
    body: JSON.stringify(user),
  });
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "ユーザー更新に失敗しました"));
  }
  return response.json();
}

export async function deleteUser(token: string): Promise<void> {
const response = await fetchWithAuth(`${API_URL}/mypage`, token, {
  method: "DELETE",
});

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "ユーザー削除に失敗しました"));
  }
}
