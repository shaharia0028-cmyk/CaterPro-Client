export default function ListFilters({
  action,
  search,
  status,
  placeholder,
}: {
  action: string;
  search?: string;
  status?: string;
  placeholder: string;
}) {
  return (
    <form action={action} className="mb-4 flex flex-wrap gap-2">
      <input name="search" defaultValue={search} placeholder={placeholder} className="field max-w-xs" />
      <select name="status" defaultValue={status ?? ""} className="field w-auto">
        <option value="">All statuses</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      <button className="btn-primary">Filter</button>
    </form>
  );
}
