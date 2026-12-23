import Link from "next/link";
import ActiveToggle from "./ActiveToggle";
import RoleSelect from "./RoleSelect";

export interface UserRow {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  isActive?: boolean;
  createdAt?: string;
  businessName?: string;
  packageCount?: number;
}

export default function UserTable({ rows, showBusiness = false }: { rows: UserRow[]; showBusiness?: boolean }) {
  if (!rows.length) {
    return (
      <div className="rounded-[var(--radius-card)] border border-dashed border-parchment p-10 text-center text-ink/60">
        Nothing to show yet.
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-parchment bg-white">
      <table className="stack w-full text-left text-sm">
        <thead className="bg-linen text-xs uppercase tracking-wide text-ink/70">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            {showBusiness && <th className="px-4 py-3">Business</th>}
            {showBusiness && <th className="px-4 py-3">Packages</th>}
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((u) => {
            const active = u.isActive !== false;
            return (
              <tr key={u._id} className="border-t border-parchment">
                <td data-label="Name" className="px-4 py-3 font-medium">
                  <Link href={`/dashboard/admin/users/${u._id}`} className="text-pomegranate underline">{u.name}</Link>
                </td>
                <td data-label="Email" className="px-4 py-3">{u.email}</td>
                {showBusiness && <td data-label="Business" className="px-4 py-3">{u.businessName ?? "-"}</td>}
                {showBusiness && <td data-label="Packages" className="px-4 py-3">{u.packageCount ?? 0}</td>}
                <td data-label="Status" className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold ${
                      active ? "bg-cardamom/15 text-cardamom" : "bg-pomegranate/15 text-pomegranate"
                    }`}
                  >
                    {active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td data-label="Action" className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    {!showBusiness && <RoleSelect userId={u._id} name={u.name} />}
                    <ActiveToggle userId={u._id} isActive={active} name={u.name} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
