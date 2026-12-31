import { LoginRequest } from "../types/login";

import { UserResponse } from "../types/user";

import { API_BASE_URL, getErrorMessage } from "./apiBase";

const API_URL = `${API_BASE_URL}/auth/login`;
export async function login(
  loginRequest: LoginRequest
): Promise<UserResponse> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(loginRequest),
  });
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "ログインに失敗しました"));
  }
  const data: UserResponse = await response.json();
  return data;
}