// 利用者の地域での今日の日付（yyyy-MM-dd）
// toISOString()はUTCになり、日本では朝9時まで前日になるため使わない
export function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
