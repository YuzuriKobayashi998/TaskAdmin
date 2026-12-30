"use client";

import { notify, notifyError } from "@/app/components/Notice";
import PageFrame from "@/app/components/PageFrame";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TaskCategoryCreateRequest } from "@/app/types/taskCategory";
import { createTaskCategory } from "@/app/services/taskCategoryApi";
import { today } from "@/app/utils/date";

export default function CreateUserPage(){
    const router = useRouter();

const [category, setCategory] = useState<TaskCategoryCreateRequest>({
    title:"",
    description:"",
    isFinished:false,
    dueDate:"",
});
const handleSubmit = async (
    e:React.SyntheticEvent<HTMLFormElement>
) => {
    e.preventDefault();
    //入力チェック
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

      if(!token) {
        notifyError("ログインしてください");
        router.push("/user/login");
        return;
      }
        await createTaskCategory(token, category);
        notify("カテゴリの登録が完了しました");
        //ユーザー登録が完了したらログイン画面に行く
        router.push("/user/mypage")
    } catch(error:unknown) {
        console.error(error);
        if(error instanceof Error) {
            notifyError(error.message);
        } else {
            notifyError("カテゴリ登録に失敗しました");
        }
    }
};

  return (
    <PageFrame title="カテゴリ登録" narrow>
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
            min={today()}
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
            作成
          </button>
          <button type="button" className="btn-plain" onClick={() => router.push("/user/mypage")}>
            戻る
          </button>
        </div>
      </form>
    </PageFrame>
  );
}
