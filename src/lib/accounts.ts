import { auth } from "./auth";
import { db } from "./mongodb";

export class EmailExistsError extends Error {
  constructor() {
    super("An account with this email already exists");
  }
}

interface NewAccount {
  name: string;
  email: string;
  password: string;
  role: "admin" | "manager" | "customer";
  phone?: string;
  businessName?: string;
  address?: string;
}

/**
 * Creates an email/password account directly through BetterAuth's internal adapter.
 * Unlike auth.api.signUpEmail this does NOT create a session, so the admin who
 * calls it stays signed in as the admin.
 */
export async function createCredentialAccount(input: NewAccount) {
  const ctx = await auth.$context;
  const email = input.email.trim().toLowerCase();

  if (await ctx.internalAdapter.findUserByEmail(email)) throw new EmailExistsError();

  const user = await ctx.internalAdapter.createUser(
    { name: input.name.trim(), email, emailVerified: true },
    { method: "admin" },
  );
  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await ctx.password.hash(input.password),
  });

  // Role and business fields are server-controlled, so they are written directly.
  const extras = Object.fromEntries(
    Object.entries({
      phone: input.phone,
      businessName: input.businessName,
      address: input.address,
    }).filter(([, v]) => v),
  );
  await db.collection("user").updateOne(
    { email },
    { $set: { role: input.role, isActive: true, emailVerified: true, ...extras } },
  );
  return { id: user.id, email, name: input.name.trim(), role: input.role };
}
