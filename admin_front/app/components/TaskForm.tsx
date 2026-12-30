"use client";

import { useState } from "react";
import { createTask, updateTask } from "@/app/services/taskApi";
import { TaskCreateRequest, TaskResponse } from "@/app/types/task";
import { today } from "@/app/utils/date";

type Props = {
  categoryId: number;
  // 編集するタスク。新しく登録するときは渡さない
  task?: TaskResponse;
  cancelLabel: string;
  onSaved: () => void;
  onCancel: () => void;
};

// タスクの登録と編集に共通の入力欄
export default function TaskForm({ categoryId, task, cancelLabel, onSaved, onCancel }: Props) {
  const [values, setValues] = useState<TaskCreateRequest>({
    title: task?.title ?? "",
    startDate: task?.startDate ?? "",
    endDate: task?.endDate ?? "",
    priority: task?.priority ?? 0,
    isFinished: task?.isFinished ?? false,
    taskCategoryId: categoryId,
  });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!values.priority) {
      setError("優先度を選択してください");
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) {
      setError("ログインしてください");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      if (task) {
        await updateTask(token, task.id, values);
      } else {
        await createTask(token, values);
      }
      onSaved();
    } catch (error: unknown) {
      console.error(error);
      setError(error instanceof Error ? error.message : "タスクの保存に失敗しました");
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <label className="field">
        タスク名
        <input
          type="text"
          value={values.title}
          required
          onChange={(e) => setValues({ ...values, title: e.target.value })}
        />
      </label>
      <div className="grid gap-6 sm:grid-cols-2">
        {/* 開始日や期限を過ぎたタスクも編集できるように、今日以降に限るのは登録のときだけにする */}
        <label className="field">
          開始日
          <input
            type="date"
            min={task ? undefined : today()}
            value={values.startDate}
            required
            onChange={(e) => setValues({ ...values, startDate: e.target.value })}
          />
        </label>
        <label className="field">
          終了日
          <input
            type="date"
            min={values.startDate || (task ? undefined : today())}
            value={values.endDate}
            required
            onChange={(e) => setValues({ ...values, endDate: e.target.value })}
          />
        </label>
      </div>
      <label className="field">
        優先度
        <select
          value={values.priority}
          onChange={(e) => setValues({ ...values, priority: Number(e.target.value) })}
        >
          <option value={0}>選択してください</option>
          <option value={1}>1</option>
          <option value={2}>2</option>
          <option value={3}>3</option>
        </select>
      </label>
      {error && (
        <p role="alert" className="font-semibold whitespace-pre-line text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" className="btn-primary" disabled={isSaving}>
          {task ? "更新" : "登録"}
        </button>
        <button type="button" className="btn-plain" onClick={onCancel}>
          {cancelLabel}
        </button>
      </div>
    </form>
  );
}
