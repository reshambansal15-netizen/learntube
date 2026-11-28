import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { connectDB } from "../db/mongoose";
import { UserModel } from "../models/User";
import { SessionModel } from "../models/Session";
import { getDummyPasswordHash, hashPassword, verifyPassword } from "../auth/password";
import {
  clearSessionCookie,
  generateSessionToken,
  hashSessionToken,
  sessionExpiry,
  setSessionCookie,
} from "../auth/session-cookie";
import { authMiddleware } from "../auth/middleware";

const emailSchema = z.string().trim().toLowerCase().email();
const passwordSchema = z.string().min(8, "Password must be at least 8 characters");

function publicUser(user: {
  _id: unknown;
  name: string;
  email: string;
  streak: number;
  xp: number;
  skillLevel: string;
  achievementsUnlocked: number;
  upcomingRevisionSets: number;
}) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    streak: user.streak,
    xp: user.xp,
    skillLevel: user.skillLevel,
    achievementsUnlocked: user.achievementsUnlocked,
    upcomingRevisionSets: user.upcomingRevisionSets,
  };
}

async function issueSession(userId: string) {
  // Rotate: destroy any pre-existing sessions for this user, then issue fresh.
  await SessionModel.deleteMany({ userId });
  const token = generateSessionToken();
  await SessionModel.create({
    tokenHash: hashSessionToken(token),
    userId,
    expiresAt: sessionExpiry(),
  });
  setSessionCookie(token);
}

export const signup = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().trim().min(1, "Name is required").max(120),
      email: emailSchema,
      password: passwordSchema,
    }),
  )
  .handler(async ({ data }) => {
    await connectDB();

    const existing = await UserModel.findOne({ email: data.email });
    if (existing) {
      // Generic message — don't reveal that the email is already registered.
      throw new Error("Could not create account with those details.");
    }

    const passwordHash = await hashPassword(data.password);
    const user = await UserModel.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    await issueSession(user._id.toString());
    return { user: publicUser(user) };
  });

export const login = createServerFn({ method: "POST" })
  .validator(z.object({ email: emailSchema, password: z.string().min(1) }))
  .handler(async ({ data }) => {
    await connectDB();

    const user = await UserModel.findOne({ email: data.email });

    // Always run a full bcrypt compare, even when the user doesn't exist,
    // so this branch takes the same time as a wrong-password attempt on a
    // real account (defeats user-enumeration via response timing).
    const hashToCheck = user?.passwordHash ?? (await getDummyPasswordHash());
    const passwordMatches = await verifyPassword(hashToCheck, data.password);

    if (!user || !passwordMatches) {
      throw new Error("Invalid email or password");
    }

    await issueSession(user._id.toString());
    return { user: publicUser(user) };
  });

export const logout = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await connectDB();
    await SessionModel.deleteMany({ userId: context.user._id });
    clearSessionCookie();
    return { ok: true };
  });

export const me = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    return { user: publicUser(context.user) };
  });

/**
 * Non-throwing session check for route `beforeLoad` guards (UX redirect to
 * /login). This is NOT the security boundary — every server function that
 * returns private data still applies `authMiddleware` itself.
 */
export const getOptionalUser = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { readSessionToken, hashSessionToken } = await import("../auth/session-cookie");
    const token = readSessionToken();
    if (!token) return { user: null };

    await connectDB();
    const session = await SessionModel.findOne({
      tokenHash: hashSessionToken(token),
      expiresAt: { $gt: new Date() },
    });
    if (!session) return { user: null };

    const user = await UserModel.findById(session.userId);
    if (!user) return { user: null };

    return { user: publicUser(user) };
  } catch {
    return { user: null };
  }
});
