"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { notify, notifyError } from "@/app/components/Notice";
import PageFrame from "@/app/components/PageFrame";
import TaskForm from "@/app/components/TaskForm";
import { getTaskById } from "@/app/services/taskApi";
import { TaskResponse } from "@/app/types/task";

export default function UpdateTaskPage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);

  const [task, setTask] = useState<TaskResponse | null>(null);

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
        setTask(await getTaskById(token, id));
      } catch (error) {
        console.error(error);
        notifyError("タスクの取得に失敗しました");
      }
    }

    fetchTask();
  }, [id, router]);

  const goToList = () => router.push(`/task/readAll/${task?.taskCategory.id}`);

  return (
    <PageFrame title="タスク編集" narrow>
      {task && (
        <TaskForm
          categoryId={task.taskCategory.id}
          task={task}
          cancelLabel="タスク一覧に戻る"
          onSaved={() => {
            notify("タスクの更新が完了しました");
            goToList();
          }}
          onCancel={goToList}
        />
      )}
    </PageFrame>
  );
}
