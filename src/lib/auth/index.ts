import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { getDb, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";

export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(getDb()) as NextAuthOptions["adapter"],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/signin",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const db = getDb();
        const user = await db
          .select()
          .from(schema.users)
          .where(eq(schema.users.email, credentials.email.toLowerCase()))
          .then((r) => r[0]);

        if (!user || !user.passwordHash) return null;
        if (user.accountStatus !== "active") return null;

        const valid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.displayName,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role ?? "user";
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role = token.role as string;
        (session.user as { id?: string }).id = token.id as string;
      }
      return session;
    },
  },
};

export async function createUser(params: {
  email: string;
  password: string;
  displayName: string;
}) {
  const db = getDb();
  const existing = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, params.email.toLowerCase()));

  if (existing.length > 0) {
    throw new Error("Email already registered");
  }

  const id = nanoid();
  const passwordHash = await bcrypt.hash(params.password, 10);

  await db.insert(schema.users).values({
    id,
    email: params.email.toLowerCase(),
    displayName: params.displayName,
    passwordHash,
    role: "user",
    trustScore: 1,
    accountStatus: "active",
  });

  await db.insert(schema.userStats).values({ userId: id });

  return { id, email: params.email };
}

export function isAdmin(role?: string): boolean {
  return role === "admin" || role === "moderator";
}
