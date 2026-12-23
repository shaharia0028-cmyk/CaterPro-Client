import ProfilePage from "@/app/dashboard/profile/page";
import { requireRole } from "@/lib/session";

export const metadata = { title: "My profile" };

export default async function Page() {
  await requireRole("customer");
  return <ProfilePage />;
}
