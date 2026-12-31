"use client";

import Link from "next/link";
import { useState } from "react";
import DueDate from "./DueDate";
import { TaskResponse } from "@/app/types/task";
import { daysUntil } from "@/app/utils/date";

// 最初に出す件数。多いときにカテゴリの一覧が下に押し出されないようにする
const FIRST_COUNT = 5;

type Props = { tasks: TaskResponse[]; onFinish: (id: number) => void };

// 期限切れと3日以内の未完了タスクを、期限の近い順に出す。なければ何も出さない
export default function DueSoonTasks({ tasks, onFinish }: Props) {
  const [showsAll, setShowsAll] = useState(false);

  const dueSoon = tasks
    .filter((task) => !task.isFinished && daysUntil(task.endDate) <= 3)
    .sort((a, b) => a.endDate.localeCompare(b.endDate));
  if (dueSoon.length === 0) return null;

  const overdueCount = dueSoon.filter((task) => daysUntil(task.endDate) < 0).length;
  const shown = showsAll ? dueSoon : dueSoon.slice(0, FIRST_COUNT);

  return (
    <section aria-labelledby="due-soon-title" className="mb-10">
      <h2 id="due-soon-title" className="text-xl font-bold">
        期限が近いタスク
      </h2>
      <p className="mt-1 mb-3 text-sub">
        {`期限切れ ${overdueCount}件、3日以内 ${dueSoon.length - overdueCount}件`}
      </p>
      <ul className="space-y-3">
        {shown.map((task) => (
          <li
            key={task.id}
            className="relative flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-line bg-paper p-4 transition-colors hover:border-brand hover:bg-brand-soft"
          >
            <DueDate date={task.endDate} isFinished={task.isFinished} />
            <div className="min-w-0 flex-1 basis-28">
              <h3 className="text-lg font-bold break-words">
                <Link
                  href={`/task/readAll/${task.taskCategory.id}`}
                  className="after:absolute after:inset-0 after:rounded-xl"
                >
                  {task.title}
                </Link>
              </h3>
              <p className="mt-1 text-sub break-words">{task.taskCategory.title}</p>
            </div>
            <button
              type="button"
              className="btn-plain relative z-10 ml-auto"
              onClick={() => onFinish(task.id)}
            >
              完了
            </button>
          </li>
        ))}
      </ul>
      {dueSoon.length > FIRST_COUNT && (
        <button type="button" className="btn-quiet mt-3" onClick={() => setShowsAll(!showsAll)}>
          {showsAll ? "少なく表示" : `残り${dueSoon.length - FIRST_COUNT}件を表示`}
        </button>
      )}
    </section>
  );
}
