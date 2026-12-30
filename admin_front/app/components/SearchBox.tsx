type Props = { label: string; value: string; onChange: (value: string) => void };

export default function SearchBox({ label, value, onChange }: Props) {
  return (
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-11 w-full rounded-lg border border-line bg-paper px-4 transition-colors placeholder:text-sub hover:border-brand focus:outline-2 focus:outline-brand sm:mr-auto sm:w-80"
    />
  );
}
