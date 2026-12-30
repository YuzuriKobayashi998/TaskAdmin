"use client";

import { notify, notifyError } from "@/app/components/Notice";
import PageFrame from "@/app/components/PageFrame";
import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { TaskCreateRequest } from "@/app/types/task";
import { createTask } from "@/app/services/taskApi";
import { today } from "@/app/utils/date";

export default function CreateTaskPage(){
    const router = useRouter();
    const params = useParams();
    const categoryId = Number(params.id);

const [task, setTask] = useState<TaskCreateRequest>({
    title:"",
    startDate:"",
    endDate:"",
    isFinished:false,
    priority:0,
    taskCategoryId:categoryId,
});

const handleSubmit = async (
    e:React.SyntheticEvent<HTMLFormElement>
) => {
    e.preventDefault();
    //入力チェック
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
      if(!token) {
        notifyError("ログインしてください");
        router.push("/user/login");
        return;
      }
        await createTask(token, task);
        notify("タスクの登録が完了しました");
        //ユーザー登録が完了したらログイン画面に行く
        router.push(`/task/readAll/${task.taskCategoryId}`);
    } catch(error:unknown) {
        console.error(error);
        notifyError((error as Error).message);
    }
};
  return (
    <PageFrame title="タスク登録" narrow>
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
              min={today()}
              value={task.startDate}
              required
              onChange={(e) => setTask({ ...task, startDate: e.target.value })}
            />
          </label>
          <label className="field">
            終了日
            <input
              type="date"
              min={task.startDate || today()}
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
            登録
          </button>
          <button type="button" className="btn-plain" onClick={() => router.back()}>
            タスク一覧に戻る
          </button>
        </div>
      </form>
    </PageFrame>
  );
}
