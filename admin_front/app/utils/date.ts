// 利用者の地域での今日の日付（yyyy-MM-dd）
// toISOString()はUTCになり、日本では朝9時まで前日になるため使わない
export function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// 今日からその日まであと何日か。過ぎていたらマイナスになる
export function daysUntil(date: string): number {
  return Math.round((Date.parse(date) - Date.parse(today())) / 86_400_000);
}

// 「2027/1/5」の形にする。年が分からないと困る開始日や終了日の表示に使う
export function formatDate(date: string): string {
  return date.split("-").map(Number).join("/");
}
