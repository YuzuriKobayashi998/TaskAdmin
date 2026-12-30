import { daysUntil } from "@/app/utils/date";

type Props = { date: string; isFinished: boolean };

// 期限日の札。期限切れは赤、3日以内は黄色にする
export default function DueDate({ date, isFinished }: Props) {
  const [, month, day] = date.split("-").map(Number);
  const rest = daysUntil(date);

  let color = "bg-brand-soft text-brand-dark";
  let label = `あと${rest}日`;
  if (isFinished) {
    color = "bg-[#ececf0] text-sub";
    label = "完了";
  } else if (rest < 0) {
    color = "bg-danger text-white";
    label = `${-rest}日超過`;
  } else if (rest <= 3) {
    color = "bg-sun text-ink";
    label = rest === 0 ? "今日まで" : label;
  }

  return (
    <div className={`w-20 shrink-0 rounded-xl py-2.5 text-center tabular-nums ${color}`}>
      <p className="text-sm font-semibold">{month}月</p>
      <p className="text-4xl leading-none font-bold">{day}</p>
      <p className="mt-1.5 text-xs font-semibold">{label}</p>
    </div>
  );
}
