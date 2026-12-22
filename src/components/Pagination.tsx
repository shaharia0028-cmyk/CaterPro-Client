import Link from "next/link";

interface Props {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  totalPages: number;
}

export default function Pagination({ basePath, params, page, totalPages }: Props) {
  if (totalPages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, page: String(p) })) if (v) sp.set(k, v);
    return `${basePath}?${sp.toString()}`;
  };
  return (
    <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
      {page > 1 ? <Link className="btn-outline" href={href(page - 1)}>Previous</Link> : <span />}
      <span>Page {page} of {totalPages}</span>
      {page < totalPages ? <Link className="btn-outline" href={href(page + 1)}>Next</Link> : <span />}
    </nav>
  );
}
