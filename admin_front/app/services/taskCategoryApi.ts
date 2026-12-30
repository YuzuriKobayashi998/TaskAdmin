import { TaskCategoryCreateRequest } from "../types/taskCategory";
import { TaskCategoryUpdateRequest } from "../types/taskCategory";
import { TaskCategoryResponse } from "../types/taskCategory";

import { API_BASE_URL, fetchWithAuth, getErrorMessage } from "./apiBase";

const API_URL = `${API_BASE_URL}/task-category`;

export async function getTaskCategories(token: string): Promise<TaskCategoryResponse[]> {
  const response = await fetchWithAuth(`${API_URL}`, token);

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "カテゴリ一覧の取得に失敗しました"));
  }

  return response.json();
}

export async function createTaskCategory(
  token: string,
  category: TaskCategoryCreateRequest
): Promise<TaskCategoryResponse> {
  const response = await fetchWithAuth(`${API_URL}`, token, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(category),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "カテゴリの作成に失敗しました"));
  }

  return response.json();
}

export async function updateTaskCategory(
  token: string,
  id: number,
  category: TaskCategoryUpdateRequest
): Promise<TaskCategoryResponse> {
  const response = await fetchWithAuth(`${API_URL}/${id}`, token, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(category),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "カテゴリの更新に失敗しました"));
  }

  return response.json();
}

export async function deleteTaskCategory(
  token: string,
  id: number
): Promise<void> {
  const response = await fetchWithAuth(`${API_URL}/${id}`, token, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "カテゴリの削除に失敗しました"));
  }
}

export async function getTaskCategoryById(
  token: string,
  id: number
): Promise<TaskCategoryResponse> {
  const response = await fetchWithAuth(`${API_URL}/${id}`, token);
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "カテゴリの取得に失敗しました"));
  }
  return response.json();
}
export async function finishTaskCategory(token: string, id: number): Promise<void> {
  const response = await fetchWithAuth(`${API_URL}/finish/${id}`, token, {
    method: "PATCH",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "ステータスの変更に失敗しました"));
  }
} 