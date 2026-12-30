"use client";

import { useEffect, useRef } from "react";
import TaskForm from "./TaskForm";
import { TaskResponse } from "@/app/types/task";

type Props = {
  categoryId: number;
  task?: TaskResponse;
  onSaved: () => void;
  onClose: () => void;
};

// 一覧の上に重ねて出す、タスクの登録と編集の画面。表示したいときだけ置く
export default function TaskDialog({ categoryId, task, onSaved, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="task-dialog-title"
      className="m-auto w-[min(36rem,calc(100%-2rem))] rounded-xl bg-paper p-6 text-ink backdrop:bg-ink/60 sm:p-8"
    >
      <h2 id="task-dialog-title" className="mb-6 text-2xl font-bold">
        {task ? "タスク編集" : "タスク登録"}
      </h2>
      <TaskForm
        categoryId={categoryId}
        task={task}
        cancelLabel="やめる"
        onSaved={onSaved}
        onCancel={() => dialog.current?.close()}
      />
    </dialog>
  );
}
