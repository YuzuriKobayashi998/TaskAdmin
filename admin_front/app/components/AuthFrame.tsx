// ログインとユーザー登録に共通の枠。左の絵は、一覧画面の期限日の札を並べたもの
const days = [
  { day: 12, className: "bg-white/15 text-white/70", done: true },
  { day: 15, className: "bg-white/15 text-white/70", done: true },
  { day: 18, className: "bg-sun text-ink", done: false },
  { day: 21, className: "bg-white text-ink", done: false },
  { day: 24, className: "bg-white text-ink", done: false },
  { day: 30, className: "bg-white text-ink", done: false },
];

export default function AuthFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col lg:grid lg:grid-cols-2">
      <div className="flex flex-col justify-between gap-8 overflow-hidden bg-brand px-6 py-7 text-white lg:p-12">
        <p className="text-xl font-bold">TaskAdmin</p>
        <div aria-hidden className="grid max-w-md grid-cols-6 gap-2 lg:grid-cols-3 lg:gap-4">
          {days.map(({ day, className, done }) => (
            <div
              key={day}
              className={`flex aspect-square items-center justify-center rounded-lg text-2xl font-bold tabular-nums lg:rounded-2xl lg:text-6xl ${className}`}
            >
              <span className={done ? "line-through" : ""}>{day}</span>
            </div>
          ))}
        </div>
        <p className="hidden text-lg font-semibold lg:block">期限の近い順に、やることが並びます。</p>
      </div>
      <main className="flex flex-1 items-start justify-center px-6 py-10 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="mb-7 text-3xl font-bold">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}
