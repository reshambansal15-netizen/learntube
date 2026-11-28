import { createMiddleware } from "@tanstack/react-start";
import { connectDB } from "../db/mongoose";
import { SessionModel } from "../models/Session";
import { UserModel, type UserDoc } from "../models/User";
import { hashSessionToken, readSessionToken } from "./session-cookie";

export type AuthedContext = {
  user: UserDoc;
  sessionId: string;
};

/**
 * Attach to any server function that reads or writes private user data.
 * This is the actual security boundary — route-level redirects are UX only,
 * the RPC is reachable directly regardless of which page the client is on.
 */
export const authMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const token = readSessionToken();
    if (!token) throw new Error("Unauthorized");

    await connectDB();
    const session = await SessionModel.findOne({
      tokenHash: hashSessionToken(token),
      expiresAt: { $gt: new Date() },
    });
    if (!session) throw new Error("Unauthorized");

    const user = await UserModel.findById(session.userId);
    if (!user) throw new Error("Unauthorized");

    return next({ context: { user, sessionId: session._id.toString() } });
  },
);

