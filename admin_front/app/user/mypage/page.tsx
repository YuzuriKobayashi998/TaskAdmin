"use client"

import { ask, notify, notifyError } from "@/app/components/Notice";
import DueDate from "@/app/components/DueDate";
import PageFrame from "@/app/components/PageFrame";
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, useCallback } from "react"
import { deleteTaskCategory, finishTaskCategory } from "@/app/services/taskCategoryApi"
import { getTaskCategories } from "@/app/services/taskCategoryApi"
import { TaskCategoryResponse } from "@/app/types/taskCategory"


export default function Mypage() {
    const [categories, setCategories] = useState<TaskCategoryResponse[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const [sortOrder, setSortOrder] = useState("asc");
    const sortedCategories = [...categories].sort((a, b) => {
          // 完了済みを最後にする
          if (a.isFinished !== b.isFinished) {
            return a.isFinished ? 1 : -1;
          }
        if (sortOrder === "asc") {
          return (
            new Date(a.dueDate).getTime() -
            new Date(b.dueDate).getTime()
          );
        }
        return (
          new Date(b.dueDate).getTime() -
          new Date(a.dueDate).getTime()
        );
      });
    const router = useRouter();

    const fetchCategories = useCallback(async () => {
      const token =localStorage.getItem("token");
      if (!token) {
        notifyError("ログインしてください");
        router.push("/user/login");
        return;
      }
      try {
        const data = await getTaskCategories(token);
        setCategories(data);
        setIsLoaded(true);
      } catch (error) {
        console.error(error);
        notifyError("カテゴリの取得に失敗しました");
      }
    }, [router]);

    useEffect(() => {
      fetchCategories();
    }, [fetchCategories]);

    //ステータス変更処理のメソッド
        const handleFinish = async (id: number) => {
      if (!(await ask("ステータスを変更しますか？", "変更する"))) {
        return;
      }
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          notifyError("ログインしてください");
          router.push("/user/login");
          return;
        }
        await finishTaskCategory(token, id);
        notify("ステータスを変更しました");
        // 一覧を再取得
        await fetchCategories();
      } catch (error) {
        console.error(error);
        notifyError("ステータスの変更に失敗しました");
      }
    };

    //タスク削除処理のメソッド
    const handleDelete = async (id: number) => {
  if (!(await ask("このカテゴリを削除しますか？中のタスクも削除されます", "削除する"))) {
    return;
  }
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      notifyError("ログインしてください");
      return;
    }
    await deleteTaskCategory(token, id);
    notify("削除しました");
    // 一覧を再取得
        await fetchCategories();
  } catch (error) {
    console.error(error);
    notifyError("削除に失敗しました");
  }
};

  const openCount = categories.filter((category) => !category.isFinished).length;

  return (
    <PageFrame
      title="マイページ"
      lead={isLoaded && <p>{`未完了 ${openCount}件、完了 ${categories.length - openCount}件`}</p>}
      action={
        <button type="button" className="btn-accent" onClick={() => router.push("/taskCategory/create")}>
          カテゴリ作成
        </button>
      }
    >
      {isLoaded && categories.length === 0 && (
        <div className="py-14 text-center">
          <p className="text-xl font-bold">カテゴリがまだありません</p>
          <p className="mt-2 text-sub">右上の「カテゴリ作成」から、最初の1件を追加できます。</p>
        </div>
      )}

      {categories.length > 0 && (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="font-semibold">期限日順</span>
            <select
              aria-label="昇順か降順か"
              className="select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="asc">昇順</option>
              <option value="desc">降順</option>
            </select>
          </div>
          <ul className="space-y-3">
            {sortedCategories.map((category) => (
              <li
                key={category.id}
                className="relative flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-line bg-paper p-4 transition-colors hover:border-brand hover:bg-brand-soft"
              >
                <DueDate date={category.dueDate} isFinished={category.isFinished} />
                <div className="min-w-0 flex-1 basis-40">
                  <h2 className={`text-lg font-bold break-words ${category.isFinished ? "text-sub line-through" : ""}`}>
                    <Link href={`/task/readAll/${category.id}`} className="after:absolute after:inset-0 after:rounded-xl">
                      {category.title}
                    </Link>
                  </h2>
                  {category.description && <p className="mt-1 text-sub break-words">{category.description}</p>}
                </div>
                <div className="relative z-10 ml-auto flex flex-wrap justify-end gap-1">
                  <button type="button" className="btn-danger px-3" onClick={() => handleDelete(category.id)}>
                    削除
                  </button>
                  <button
                    type="button"
                    className="btn-quiet px-3"
                    onClick={() => router.push(`/taskCategory/update/${category.id}`)}
                  >
                    編集
                  </button>
                  <button type="button" className="btn-plain" onClick={() => handleFinish(category.id)}>
                    {category.isFinished ? "未着手に戻す" : "完了"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </PageFrame>
  );
}
