import { NextResponse } from "next/server";
import { z } from "zod";
import { createCredentialAccount, EmailExistsError } from "@/lib/accounts";
import { auth } from "@/lib/auth";

const bodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(120),
  password: z.string().min(8).max(128),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  businessName: z.string().trim().min(2).max(100),
  address: z.string().trim().max(200).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  // Same-origin only (the browser always sends Origin on POST).
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(process.env.BETTER_AUTH_URL!).origin) {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }

  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  });
  const user = session?.user as (NonNullable<typeof session>["user"] & { role?: string; isActive?: boolean }) | undefined;
  if (!user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (user.role !== "admin" || user.isActive === false) {
    return NextResponse.json({ success: false, message: "Only admins can create managers" }, { status: 403 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed",
        errors: parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      },
      { status: 400 },
    );
  }

  try {
    const account = await createCredentialAccount({ ...parsed.data, role: "manager" });
    return NextResponse.json({ success: true, data: account }, { status: 201 });
  } catch (e) {
    if (e instanceof EmailExistsError) {
      return NextResponse.json({ success: false, message: e.message }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ success: false, message: "Could not create manager" }, { status: 500 });
  }
}
