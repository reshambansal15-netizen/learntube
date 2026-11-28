import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// A hash of an arbitrary throwaway password, computed once at module load
// with the same cost factor as real password hashes. When a login attempt
// targets an email that doesn't exist, we still run a full bcrypt compare
// against this hash so the response time is indistinguishable from a
// wrong-password attempt on a real account (defeats user-enumeration via
// timing).
let dummyHashPromise: Promise<string> | null = null;
export function getDummyPasswordHash(): Promise<string> {
  if (!dummyHashPromise) {
    dummyHashPromise = bcrypt.hash("not-a-real-password-used-for-timing-safety", SALT_ROUNDS);
  }
  return dummyHashPromise;
}
