"use client";

import { notify, notifyError } from "@/app/components/Notice";
import PageFrame from "@/app/components/PageFrame";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { getTaskById, updateTask } from "@/app/services/taskApi";
import { TaskUpdateRequest } from "@/app/types/task";

export default function UpdateTaskPage() {
  const router = useRouter();
  const params = useParams();

  const id = Number(params.id);

  const [task, setTask] = useState<TaskUpdateRequest>({
    title: "",
    startDate: "",
    endDate: "",
    isFinished: false,
    priority: 0,
    taskCategoryId: 0,
  });

  // 画面表示時にタスクを取得
  useEffect(() => {
    async function fetchTask() {
      const token = localStorage.getItem("token");

      if (!token) {
        notifyError("ログインしてください");
        router.push("/user/login");
        return;
      }

      try {
        const data = await getTaskById(token, id);
        setTask({
          title: data.title,
          startDate: data.startDate,
          endDate: data.endDate,
          isFinished: data.isFinished,
          priority: data.priority,
          taskCategoryId: data.taskCategory.id,
        })
      } catch (error) {
        console.error(error);
        notifyError("タスクの取得に失敗しました");
      }
    }

    fetchTask();
  }, [id, router]);

  // 更新処理
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!task.title) {
      notifyError("タイトルを入力してください");
      return;
    }
    if (!task.startDate) {
      notifyError("開始日を入力してください");
      return;
    }
    if (!task.priority) {
      notifyError("優先度を入力してください");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        notifyError("ログインしてください");
        router.push("/user/login");
        return;
      }

      await updateTask(token, id, task);

      notify("タスクの更新が完了しました");
      router.push(`/task/readAll/${task.taskCategoryId}`);
    } catch (error: unknown) {
      console.error(error);
      if(error instanceof Error) {
        notifyError(error.message);
      } else {
        notifyError("タスク更新に失敗しました");
      }
    }
  };

  return (
    <PageFrame title="タスク編集" narrow>
      <form onSubmit={handleSubmit} className="space-y-6">
        <label className="field">
          タスク名
          <input
            type="text"
            value={task.title}
            required
            onChange={(e) => setTask({ ...task, title: e.target.value })}
          />
        </label>
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="field">
            開始日
            <input
              type="date"
              value={task.startDate}
              required
              onChange={(e) => setTask({ ...task, startDate: e.target.value })}
            />
          </label>
          <label className="field">
            終了日
            <input
              type="date"
              min={task.startDate}
              value={task.endDate}
              required
              onChange={(e) => setTask({ ...task, endDate: e.target.value })}
            />
          </label>
        </div>
        <label className="field">
          優先度
          <select
            value={task.priority}
            onChange={(e) => setTask({ ...task, priority: Number(e.target.value) })}
          >
            <option value={0}>選択してください</option>
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="btn-primary">
            更新
          </button>
          <button type="button" className="btn-plain" onClick={() => router.back()}>
            タスク一覧に戻る
          </button>
        </div>
      </form>
    </PageFrame>
  );
}
