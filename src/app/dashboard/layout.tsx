import Link from "next/link";
import SiteFooter from "@/components/site/SiteFooter";
import { ConfirmHost } from "@/components/ui/confirm";
import Img from "@/components/site/Img";
import { serverApi } from "@/lib/api";
import ChatWidget from "@/components/ChatWidget";
import Logo from "@/components/site/Logo";
import DashboardNav, { type NavItem } from "@/components/DashboardNav";
import NotificationBell from "@/components/NotificationBell";
import SignOutButton from "@/components/SignOutButton";
import { requireRole, type Role } from "@/lib/session";

const NAV: Record<Role, NavItem[]> = {
  admin: [
    { href: "/dashboard/admin", label: "Overview" },
    { href: "/dashboard/admin/managers", label: "Managers" },
    { href: "/dashboard/admin/customers", label: "Customers" },
    { href: "/dashboard/admin/categories", label: "Categories" },
    { href: "/dashboard/admin/packages", label: "Packages" },
    { href: "/dashboard/admin/bookings", label: "Bookings" },
    { href: "/dashboard/admin/transactions", label: "Transactions" },
    { href: "/dashboard/profile", label: "Profile" },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview" },
    { href: "/dashboard/manager/packages", label: "My packages" },
    { href: "/dashboard/manager/bookings", label: "Booking requests" },
    { href: "/dashboard/manager/events", label: "Confirmed events" },
    { href: "/dashboard/manager/calendar", label: "Event calendar" },
    { href: "/dashboard/manager/payments", label: "Payments" },
    { href: "/dashboard/manager/profile", label: "Profile" },
  ],
  customer: [
    { href: "/dashboard/customer", label: "Overview" },
    { href: "/dashboard/customer/bookings", label: "My bookings" },
    { href: "/dashboard/customer/payments", label: "Payments" },
    { href: "/dashboard/customer/wishlist", label: "Wishlist" },
    { href: "/dashboard/customer/packages", label: "Browse packages" },
    { href: "/dashboard/customer/profile", label: "Profile" },
  ],
};

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const { user, role } = await requireRole(); // any signed-in, active user
  // Read the saved image from the API: the session cookie can be a few minutes out of date.
  const image = await serverApi<{ data: { image?: string } }>("/profile")
    .then((r) => r.data.image)
    .catch(() => user.image);

  return (
    <>
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="bg-pomegranate p-4 text-paper md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:self-start md:overflow-y-auto">
        <Link href="/" className="mb-4 block"><Logo /></Link>
        <DashboardNav items={NAV[role]} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-end gap-4 border-b border-parchment bg-linen px-6 py-3 text-sm">
          <nav aria-label="Site" className="mr-auto hidden gap-4 font-medium lg:flex">
            <Link href="/" className="hover:text-pomegranate">Home</Link>
            <Link href="/packages" className="hover:text-pomegranate">Catering Services</Link>
            <Link href="/about" className="hover:text-pomegranate">About Us</Link>
            <Link href="/contact" className="hover:text-pomegranate">Contact</Link>
          </nav>
          <NotificationBell bookingsPath={`/dashboard/${role}/bookings`} />
          <Link href="/dashboard/profile" className="flex items-center gap-2 hover:underline" title="My profile">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-parchment bg-white font-semibold text-pomegranate">
              {image ? <Img src={image} alt="" className="h-full w-full object-cover" /> : user.name.charAt(0).toUpperCase()}
            </span>
            {user.name}{" "}
            <span className="rounded bg-saffron px-2 py-0.5 text-xs font-semibold capitalize text-ink">{role}</span>
          </Link>
          <SignOutButton />
        </header>
        <div className="dash-content flex-1 p-4 md:p-6">{children}</div>
        {role === "customer" && <ChatWidget />}
      </div>
    </div>
    <div className="relative z-30 [&>footer]:mt-0">
      <SiteFooter />
      <ConfirmHost />
    </div>
    </>
  );
}
