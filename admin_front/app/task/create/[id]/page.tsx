"use client";

import { useParams, useRouter } from "next/navigation";
import { notify } from "@/app/components/Notice";
import PageFrame from "@/app/components/PageFrame";
import TaskForm from "@/app/components/TaskForm";

export default function CreateTaskPage() {
  const router = useRouter();
  const params = useParams();
  const categoryId = Number(params.id);
  const listUrl = `/task/readAll/${categoryId}`;

  return (
    <PageFrame title="タスク登録" narrow>
      <TaskForm
        categoryId={categoryId}
        cancelLabel="タスク一覧に戻る"
        onSaved={() => {
          notify("タスクの登録が完了しました");
          router.push(listUrl);
        }}
        onCancel={() => router.push(listUrl)}
      />
    </PageFrame>
  );
}
