// APIの接続先。ビルド時に NEXT_PUBLIC_API_BASE_URL の値が埋め込まれる
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
