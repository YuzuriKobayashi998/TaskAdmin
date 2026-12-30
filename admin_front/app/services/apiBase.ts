import { notifyErrorAfterReload } from "../components/Notice";

// APIの接続先。ビルド時に NEXT_PUBLIC_API_BASE_URL の値が埋め込まれる
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

// APIが返したエラーの理由を取り出す。なければ決まった文を使う
export async function getErrorMessage(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const data = await response.json();
    return data.message || fallback;
  } catch {
    return fallback;
  }
}

// ログインが必要なAPIを呼ぶ。ログインの期限が切れていたらログイン画面に戻す
export async function fetchWithAuth(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<Response> {
  const response = await fetch(url, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) {
    localStorage.removeItem("token");
    notifyErrorAfterReload("ログインの有効期限が切れました。もう一度ログインしてください");
    window.location.href = "/user/login";
    // 画面が切り替わるまで、呼び出し元のエラー表示を出さない
    return new Promise(() => {});
  }
  return response;
}
