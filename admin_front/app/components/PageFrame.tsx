"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getMyUser } from "@/app/services/userApi";

// 画面を移るたびに名前が消えて見えないように、取得した名前を覚えておく
let lastUser = { token: "", name: "" };

type Props = {
  title: string;
  // 見出しの下に出す短い説明
  lead?: React.ReactNode;
  // 見出しの右に置くボタン
  action?: React.ReactNode;
  // 入力画面は幅を狭くする
  narrow?: boolean;
  children: React.ReactNode;
};

// ログイン後の画面に共通の枠（メニューと青い見出し）
export default function PageFrame({ title, lead, action, narrow, children }: Props) {
  const router = useRouter();
  const width = narrow ? "max-w-xl" : "max-w-4xl";

  const [userName, setUserName] = useState(lastUser.name);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || token === lastUser.token) return;
    getMyUser(token)
      .then(({ name }) => {
        lastUser = { token, name };
        setUserName(name);
      })
      // 名前を出せないだけで操作はできるので、お知らせは出さない
      .catch(console.error);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    lastUser = { token: "", name: "" };
    router.push("/user/login");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-brand text-white">
        <nav className="mx-auto flex max-w-4xl items-center gap-x-1 px-5 py-3">
          <Link href="/user/mypage" className="mr-auto py-2 text-lg font-bold">
            TaskAdmin
          </Link>
          <Link
            href="/user/update"
            title="ユーザー情報を変更する"
            className="flex min-w-0 items-center gap-2 rounded-md px-2 py-2 text-sm sm:px-3 font-semibold transition-colors hover:bg-white/25"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 fill-current">
              <circle cx="12" cy="8" r="4.5" />
              <path d="M3 21c0-5 4-7.5 9-7.5s9 2.5 9 7.5z" />
            </svg>
            <span className="max-w-28 truncate sm:max-w-60">{userName || "ユーザー情報"}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="shrink-0 cursor-pointer rounded-md px-2 py-2.5 sm:px-3 text-sm font-semibold transition-colors hover:bg-white/25"
          >
            ログアウト
          </button>
        </nav>
        <div className={`mx-auto flex flex-wrap items-end justify-between gap-5 px-5 pt-8 pb-10 ${width}`}>
          <div className="min-w-0">
            <h1 className="text-3xl leading-tight font-bold break-words sm:text-4xl">{title}</h1>
            {lead && <div className="mt-2">{lead}</div>}
          </div>
          {action}
        </div>
      </header>
      <main className={`mx-auto w-full flex-1 px-5 pt-8 pb-24 ${width}`}>{children}</main>
    </div>
  );
}
