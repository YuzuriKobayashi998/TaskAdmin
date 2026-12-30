"use client";

import { notifyError } from "@/app/components/Notice";
import AuthFrame from "@/app/components/AuthFrame";
import { useState, } from "react";
import { useRouter } from "next/navigation";
import { LoginRequest } from "@/app/types/login";
import { login } from "@/app/services/loginApi";
import Link from "next/link";



export default function LoginPage(){
    const router = useRouter();

const [loginUser, setUser] = useState<LoginRequest>({
    name:"",
    password:"",
});

const handleSubmit = async (
    e:React.SyntheticEvent<HTMLFormElement>
) => {
    e.preventDefault();
    //入力チェック
      if (!loginUser.name || !loginUser.password) {
    notifyError("ユーザー名とパスワードを入力してください。");
    return null;
  }
    try {
        const user = await login(loginUser);
        //トークンを保存。各所で使えるようにする
        localStorage.setItem("token", user.token);
        
        //ユーザー登録が完了したらログイン画面に行く
        router.push("/user/mypage")
    } catch(error:unknown) {
        if (error instanceof Error) {
            notifyError(error.message);
        } else {
            notifyError("ログインに失敗しました");
        }
    }
};


  return (
    <AuthFrame title="ログイン">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="field">
          ユーザー名
          <input
            type="text"
            autoComplete="username"
            value={loginUser.name}
            required
            onChange={(e) => setUser({ ...loginUser, name: e.target.value })}
          />
        </label>
        <label className="field">
          パスワード
          <input
            type="password"
            autoComplete="current-password"
            value={loginUser.password}
            required
            onChange={(e) => setUser({ ...loginUser, password: e.target.value })}
          />
        </label>
        <button type="submit" className="btn-primary w-full">
          ログイン
        </button>
      </form>
      <Link href="/user/create" className="mt-6 inline-block py-2 font-semibold text-brand underline underline-offset-4 transition-colors hover:text-ink">
        ユーザー登録はこちら
      </Link>
    </AuthFrame>
  );
}
