/**
 * Creates (or promotes) the admin account.
 * Run: npm run seed:admin
 * Needs MONGODB_URI, BETTER_AUTH_*, SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD in .env.local
 */
import { createCredentialAccount, EmailExistsError } from "../src/lib/accounts";
import { db, mongoClient } from "../src/lib/mongodb";

async function main() {
  const name = process.env.SEED_ADMIN_NAME || "CaterPro Admin";
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD first");

  try {
    await createCredentialAccount({ name, email, password, role: "admin" });
    console.log(`Created admin ${email}`);
  } catch (e) {
    if (!(e instanceof EmailExistsError)) throw e;
    await db
      .collection("user")
      .updateOne({ email: email.toLowerCase() }, { $set: { role: "admin", isActive: true, emailVerified: true } });
    console.log(`User ${email} already existed and is now an admin`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => mongoClient.close());
