"use client";

import { notify, notifyError } from "@/app/components/Notice";
import PageFrame from "@/app/components/PageFrame";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { getTaskCategoryById, updateTaskCategory } from "@/app/services/taskCategoryApi";
import { TaskCategoryUpdateRequest } from "@/app/types/taskCategory";

export default function UpdateTaskPage() {
  const router = useRouter();
  const params = useParams();

  const id = Number(params.id);

  const [category, setCategory] = useState<TaskCategoryUpdateRequest>({
    title:"",
    description:"",
    isFinished:false,
    dueDate: "",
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
        const data = await getTaskCategoryById(token, id);
        setCategory({
          title: data.title,
          description: data.description ?? "",
          isFinished: data.isFinished,
          dueDate: data.dueDate,
        })
      } catch (error) {
        console.error(error);
        notifyError("カテゴリの取得に失敗しました");
      }
    }

    fetchTask();
  }, [id, router]);

  // 更新処理
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!category.title) {
      notifyError("タイトルを入力してください");
      return;
    }
    if (!category.dueDate) {
      notifyError("期限日を入力してください");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        notifyError("ログインしてください");
        router.push("/user/login");
        return;
      }

      await updateTaskCategory(token, id, category);

      notify("カテゴリの更新が完了しました");
      router.push("/user/mypage");
    } catch (error: unknown) {
      console.error(error);
          if(error instanceof Error) {
            notifyError(error.message);
        } else {
           notifyError("カテゴリ更新に失敗しました");
        }
    }
  };

  return (
    <PageFrame title="カテゴリ編集" narrow>
      <form onSubmit={handleSubmit} className="space-y-6">
        <label className="field">
          カテゴリ名
          <input
            type="text"
            value={category.title}
            required
            onChange={(e) => setCategory({ ...category, title: e.target.value })}
          />
          <small>20文字以内</small>
        </label>
        <label className="field">
          期限日
          <input
            type="date"
            value={category.dueDate}
            required
            onChange={(e) => setCategory({ ...category, dueDate: e.target.value })}
          />
        </label>
        <label className="field">
          コメント
          <textarea
            rows={4}
            value={category.description}
            onChange={(e) => setCategory({ ...category, description: e.target.value })}
          />
          <small>100文字以内</small>
        </label>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="btn-primary">
            更新
          </button>
          <button type="button" className="btn-plain" onClick={() => router.push("/user/mypage")}>
            戻る
          </button>
        </div>
      </form>
    </PageFrame>
  );
}
