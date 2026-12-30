"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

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

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/user/login");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-brand text-white">
        <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-1 px-5 py-3">
          <Link href="/user/mypage" className="mr-auto py-2 text-lg font-bold">
            TaskAdmin
          </Link>
          <Link href="/user/update" className="rounded-md px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-white/25">
            ユーザー情報
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="cursor-pointer rounded-md px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-white/25"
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
