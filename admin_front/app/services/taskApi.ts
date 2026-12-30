import { TaskCreateRequest } from "../types/task";
import { TaskUpdateRequest } from "../types/task";
import { TaskResponse } from "../types/task";

import { API_BASE_URL, fetchWithAuth, getErrorMessage } from "./apiBase";

const API_URL = `${API_BASE_URL}/tasks`;

export async function getTasks(token: string): Promise<TaskResponse[]> {
  const response = await fetchWithAuth(`${API_URL}`, token);

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "タスク一覧の取得に失敗しました"));
  }

  return response.json();
}

export async function createTask(
  token: string,
  task: TaskCreateRequest
): Promise<TaskResponse> {
  const response = await fetchWithAuth(`${API_URL}`, token, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "タスクの作成に失敗しました"));
  }

  return response.json();
}

export async function updateTask(
  token: string,
  id: number,
  task: TaskUpdateRequest
): Promise<TaskResponse> {
  const response = await fetchWithAuth(`${API_URL}/${id}`, token, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "タスクの更新に失敗しました"));
  }

  return response.json();
}

export async function deleteTask(
  token: string,
  id: number
): Promise<void> {
  const response = await fetchWithAuth(`${API_URL}/${id}`, token, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "タスクの削除に失敗しました"));
  }
}

export async function getTaskById(
  token: string,
  id: number
): Promise<TaskResponse> {
  const response = await fetchWithAuth(`${API_URL}/${id}`, token);
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "タスクの取得に失敗しました"));
  }
  return response.json();
}

export async function getTasksByCategory(
  token: string,
  taskCategoryId: number
): Promise<TaskResponse[]> {
  const response = await fetchWithAuth(`${API_URL}/readAll/${taskCategoryId}`, token);
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "タスク一覧の取得に失敗しました"));
  }
  return await response.json();
}

export async function finishTask(token: string, id: number): Promise<void> {
  const response = await fetchWithAuth(`${API_URL}/finish/${id}`, token, {
    method: "PATCH",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "ステータスの変更に失敗しました"));
  }
} 