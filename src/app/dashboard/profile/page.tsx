import type { Metadata } from "next";
import { BusinessForm, PasswordForm, ProfileForm } from "@/components/ProfileForms";
import { serverApi } from "@/lib/api";
import { requireRole } from "@/lib/session";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "My profile" };

export default async function ProfilePage() {
  const { role } = await requireRole();
  let profile: Profile;
  try {
    profile = (await serverApi<{ data: Profile }>("/profile")).data;
  } catch (e) {
    return <p role="alert" className="mx-auto max-w-2xl rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">Could not load your profile: {(e as Error).message}</p>;
  }
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold">My profile</h1>
      <ProfileForm profile={profile} />
      {role === "manager" && <BusinessForm profile={profile} />}
      <PasswordForm />
    </section>
  );
}
