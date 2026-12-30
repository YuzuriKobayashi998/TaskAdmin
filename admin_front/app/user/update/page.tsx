"use client";

import { ask, notify, notifyError } from "@/app/components/Notice";
import PageFrame from "@/app/components/PageFrame";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getMyUser, updateUser, deleteUser } from "@/app/services/userApi";
import { UserUpdateRequest } from "@/app/types/user";

export default function UpdateUserPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserUpdateRequest>({
    name: "",
    password: "",
  });

  // 初期表示時にログインユーザーを取得
  useEffect(() => {
    async function fetchUser() {
      const token = localStorage.getItem("token");

      if (!token) {
        notifyError("ログインしてください");
        router.push("/user/login");
        return;
      }

      try {
        const data = await getMyUser(token);

        setUser({
          name: data.name,
          password: "",
        });
      } catch (error) {
        console.error(error);
        notifyError("ユーザー情報の取得に失敗しました");
      }
    }

    fetchUser();
  }, [router]);

  const handleDelete = async () => {
        if (!(await ask("このユーザーを削除しますか？", "削除する"))) {
          return;
        }
        try {
          const token = localStorage.getItem("token");
          if (!token) {
            notifyError("ログインしてください");
            return;
          }
          await deleteUser(token);
          localStorage.removeItem("token");
          notify("削除しました");
          router.push("/user/login");
        } catch (error) {
          console.error(error);
          notifyError("削除に失敗しました");
        };
      };

  // 更新処理
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (!user.name) {
      notifyError("ユーザー名を入力してください");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      notifyError("ログインしてください");
      router.push("/user/login");
      return;
    }

    try {
      await updateUser(user, token);
      notify("ユーザー情報を更新しました");
      localStorage.removeItem("token");
      router.push("/user/login");
    } catch (error: unknown) {
      console.error(error);
      if(error instanceof Error) {
        notifyError(error.message);
      } else {
        notifyError("ユーザー情報更新に失敗しました");
      }
    }
  };

  return (
    <PageFrame title="ユーザー編集" narrow>
      <form onSubmit={handleSubmit} className="space-y-6">
        <label className="field">
          ユーザー名
          <input
            type="text"
            autoComplete="username"
            value={user.name}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
          />
          <small>6～20文字</small>
        </label>
        <label className="field">
          パスワード
          <input
            type="password"
            autoComplete="new-password"
            value={user.password}
            onChange={(e) => setUser({ ...user, password: e.target.value })}
          />
          <small>変更する場合のみ、8～20文字の英数字で入力</small>
        </label>
        <p className="text-sub">更新すると、もう一度ログインが必要になります。</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="btn-primary">
            更新
          </button>
          <button type="button" className="btn-plain" onClick={() => router.push("/user/mypage")}>
            戻る
          </button>
        </div>
      </form>

      <section className="mt-14 border-t border-line pt-6">
        <h2 className="text-lg font-bold">ユーザーの削除</h2>
        <p className="mt-1 text-sub">削除すると、このユーザーではログインできなくなります。</p>
        <button type="button" className="btn-danger mt-3 -ml-5" onClick={handleDelete}>
          ユーザー削除
        </button>
      </section>
    </PageFrame>
  );
}
