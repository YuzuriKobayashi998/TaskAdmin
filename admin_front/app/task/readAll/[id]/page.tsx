"use client"

import { ask, notify, notifyError } from "@/app/components/Notice";
import DueDate from "@/app/components/DueDate";
import PageFrame from "@/app/components/PageFrame";
import SearchBox from "@/app/components/SearchBox";
import TaskDialog from "@/app/components/TaskDialog";
import { deleteTask, finishTask } from "@/app/services/taskApi";
import { useEffect, useState, useCallback } from "react"
import { useParams } from "next/navigation"
import { useRouter } from "next/navigation"
import { TaskResponse } from "@/app/types/task"
import { getTasksByCategory } from "@/app/services/taskApi"
import { getTaskCategoryById } from "@/app/services/taskCategoryApi"
import { formatDate } from "@/app/utils/date"
import { matches } from "@/app/utils/search"

export default function ReadAllTaskPage() {
  const router = useRouter();
    const params = useParams();
    const categoryId = Number(params.id);

    const [tasks, setTasks] = useState<TaskResponse[]>([]);
    const [categoryTitle, setCategoryTitle] = useState("");
    const [isLoaded, setIsLoaded] = useState(false);
    const [sortOrder, setSortOrder] = useState("asc");
    const [sortType, setSortType] = useState("dueDate");
    const [query, setQuery] = useState("");
    // 開いている入力画面。"new"は登録、タスクならその編集、nullは閉じている
    const [editing, setEditing] = useState<TaskResponse | "new" | null>(null);
    const sortedTasks = tasks.filter((task) => matches(query, task.title)).sort((a, b) => {
          // 完了済みを最後にする
          if (a.isFinished !== b.isFinished) {
            return a.isFinished ? 1 : -1;
          }
          // 並び替えの条件に応じてソートする
        if (sortType === "dueDate") {
          return sortOrder === "asc"
            ? new Date(a.endDate).getTime() - new Date(b.endDate).getTime()
            : new Date(b.endDate).getTime() - new Date(a.endDate).getTime();
        }
        if (sortType === "priority") {
          return sortOrder === "asc"
            ? a.priority - b.priority
            : b.priority - a.priority;
        }
        return 0;
      });

    const fetchTasks = useCallback(async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        notifyError("ログインしてください");
        router.push("/user/login");
        return;
      }
      try {
        const [category, data] = await Promise.all([
          getTaskCategoryById(token, categoryId),
          getTasksByCategory(token, categoryId),
        ]);
        setCategoryTitle(category.title);
        setTasks(data);
        setIsLoaded(true);
      } catch (error) {
        console.error(error);
        notifyError("タスクの取得に失敗しました");
      }
    }, [categoryId, router]);

    useEffect(() => {
      fetchTasks();
    }, [fetchTasks]);

    const handleFinish = async (id: number) => {
      if (!(await ask("ステータスを変更しますか？", "変更する"))) {
        return;
      }
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          notifyError("ログインしてください");
          return;
        }
        await finishTask(token, id);
        notify("ステータスを変更しました");
        // 一覧を再取得
        await fetchTasks();
      } catch (error) {
        console.error(error);
        notifyError("ステータスの変更に失敗しました");
      }
    };
     const handleDelete = async (id: number) => {
      if (!(await ask("このタスクを削除しますか？", "削除する"))) {
        return;
      }
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          notifyError("ログインしてください");
          return;
        }
        await deleteTask(token, id);
        notify("削除しました");
        // 一覧を再取得
        await fetchTasks();
        // router.push(`/task/readAll/${categoryId}`);
      } catch (error) {
        console.error(error);
        notifyError("削除に失敗しました");
      };
    }

  const openCount = tasks.filter((task) => !task.isFinished).length;

  return (
    <PageFrame
      title={categoryTitle || "タスク一覧"}
      lead={isLoaded && <p>{`未完了 ${openCount}件、完了 ${tasks.length - openCount}件`}</p>}
      action={
        <button type="button" className="btn-accent" onClick={() => setEditing("new")}>
          タスク作成
        </button>
      }
    >
      {isLoaded && tasks.length === 0 && (
        <div className="py-14 text-center">
          <p className="text-xl font-bold">タスクがまだありません</p>
          <p className="mt-2 text-sub">右上の「タスク作成」から、最初の1件を追加できます。</p>
        </div>
      )}

      {tasks.length > 0 && (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <SearchBox label="タスクを検索" value={query} onChange={setQuery} />
            <select
              aria-label="並び替えの項目"
              className="select"
              value={sortType}
              onChange={(e) => setSortType(e.target.value)}
            >
              <option value="dueDate">期限日</option>
              <option value="priority">優先度</option>
            </select>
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
          {sortedTasks.length === 0 && (
            <p className="py-10 text-center text-sub">「{query}」に合うタスクはありません。</p>
          )}
          <ul className="space-y-3">
            {sortedTasks.map((task) => (
              <li
                key={task.id}
                className="relative flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-line bg-paper p-4 transition-colors hover:border-brand hover:bg-brand-soft"
              >
                <DueDate date={task.endDate} isFinished={task.isFinished} />
                <div className="min-w-0 flex-1 basis-40">
                  <h2 className={`text-lg font-bold break-words ${task.isFinished ? "text-sub line-through" : ""}`}>
                    {task.title}
                  </h2>
                  <p className="mt-1 text-sub">
                    {formatDate(task.startDate)}～{formatDate(task.endDate)}
                  </p>
                  <p className="text-sub">優先度 {task.priority}</p>
                </div>
                <div className="relative z-10 ml-auto flex flex-wrap justify-end gap-1">
                  <button type="button" className="btn-danger px-3" onClick={() => handleDelete(task.id)}>
                    削除
                  </button>
                  <button
                    type="button"
                    className="btn-quiet px-3"
                    onClick={() => setEditing(task)}
                  >
                    編集
                  </button>
                  <button type="button" className="btn-plain" onClick={() => handleFinish(task.id)}>
                    {task.isFinished ? "未着手に戻す" : "完了"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <button type="button" className="btn-plain mt-8" onClick={() => router.push("/user/mypage")}>
        戻る
      </button>

      {editing && (
        <TaskDialog
          categoryId={categoryId}
          task={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            notify(editing === "new" ? "タスクの登録が完了しました" : "タスクの更新が完了しました");
            setEditing(null);
            fetchTasks();
          }}
        />
      )}
    </PageFrame>
  );
}
