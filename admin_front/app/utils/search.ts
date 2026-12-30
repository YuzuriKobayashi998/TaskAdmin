// 全角と半角、大文字と小文字の違いを無視して比べる
function normalize(text: string): string {
  return text.normalize("NFKC").toLowerCase();
}

// 検索の言葉がすべて含まれていればtrue。空白で区切ると絞り込める
export function matches(query: string, ...texts: (string | null)[]): boolean {
  const target = normalize(texts.join(" "));
  return normalize(query)
    .split(/\s+/)
    .every((word) => target.includes(word));
}
