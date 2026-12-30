"use client";

import { notify, notifyError } from "@/app/components/Notice";
import AuthFrame from "@/app/components/AuthFrame";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserCreateRequest } from "@/app/types/user";
import { createUser } from "@/app/services/userApi";


export default function CreateUserPage(){
    const router = useRouter();

const [user, setUser] = useState<UserCreateRequest>({
    name:"",
    password:"",
});

const handleSubmit = async (
    e:React.SyntheticEvent<HTMLFormElement>
) => {
    e.preventDefault();
    //入力チェック
      if (!user.name || !user.password) {
    notifyError("ユーザー名とパスワードを入力してください。");
    return;
  }
    try {
        await createUser(user);
        notify("ユーザーを登録しました");
        //ユーザー登録が完了したらログイン画面に行く
        router.push("/user/login")
    } catch(error:unknown) {
        console.error(error);
        if(error instanceof Error) {
            notifyError(error.message);
        } else {
           notifyError("ユーザー登録に失敗しました");
        }
    }
};


  return (
    <AuthFrame title="ユーザー登録">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="field">
          ユーザー名
          <input
            type="text"
            autoComplete="username"
            value={user.name}
            required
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
            required
            onChange={(e) => setUser({ ...user, password: e.target.value })}
          />
          <small>8～20文字の英数字</small>
        </label>
        <button type="submit" className="btn-primary w-full">
          登録
        </button>
      </form>
      <Link href="/user/login" className="mt-6 inline-block py-2 font-semibold text-brand underline underline-offset-4 transition-colors hover:text-ink">
        ログイン画面に戻る
      </Link>
    </AuthFrame>
  );
}
