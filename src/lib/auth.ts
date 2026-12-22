import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { db, mongoClient } from "./mongodb";

const baseURL = process.env.BETTER_AUTH_URL!;

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client: mongoClient }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  user: {
    additionalFields: {
      // input: false means these can NEVER be set from signup or profile update requests.
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      phone: { type: "string", required: false },
      // Manager business profile. Set only by the admin (account creation) or by the owner through our own API.
      businessName: { type: "string", required: false, input: false },
      businessDescription: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
      businessImage: { type: "string", required: false, input: false },
    },
  },

  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },

  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        // Keep the token small. The Express API reloads role and isActive from MongoDB.
        definePayload: ({ user }) => ({ id: user.id, email: user.email, name: user.name }),
      },
    }),
    nextCookies(), // must be last: lets server actions set auth cookies
  ],
});

export type Session = typeof auth.$Infer.Session;
