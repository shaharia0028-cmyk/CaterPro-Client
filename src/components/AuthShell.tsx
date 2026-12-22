import Link from "next/link";

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[var(--radius-card)] border border-parchment bg-linen p-8 shadow-sm">
        <Link href="/" className="font-serif text-2xl font-semibold text-pomegranate">
          CaterPro
        </Link>
        <h1 className="mt-6 text-3xl font-semibold">{title}</h1>
        <p className="mt-1 text-sm text-ink/70">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
