export default function Stat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "money" | "alert";
}) {
  const color = tone === "money" ? "text-pomegranate" : tone === "alert" ? "text-[#7a5600]" : "text-cardamom";
  return (
    <div className={`rounded-[var(--radius-card)] border p-4 ${tone === "alert" ? "border-saffron bg-saffron/15" : "border-parchment bg-linen"}`}>
      <p className="text-xs uppercase tracking-wide text-ink/60">{label}</p>
      <p className={`mt-1 font-serif text-3xl font-semibold ${color}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink/60">{hint}</p>}
    </div>
  );
}
