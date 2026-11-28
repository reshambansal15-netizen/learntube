import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";

/**
 * This template's Vite config only loads env vars prefixed `VITE_` into
 * process.env / import.meta.env (see loadEnv(mode, cwd, "VITE_") in
 * @lovable.dev/vite-tanstack-config). Plain server-side vars like
 * MONGODB_URI are never populated automatically — neither in `vite dev`
 * nor in the built Nitro server — so we load the project's .env file
 * ourselves here, explicitly, rather than relying on process.cwd() (which
 * can differ depending on how/where the dev server or a task runner was
 * launched from).
 *
 * This file only ever runs on the server (it's under src/backend/, which
 * the framework's import-protection plugin refuses to bundle into the
 * client), so requiring a Node-only package here is safe.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
// src/backend/db/mongoose.ts -> project root is 3 levels up.
const projectRoot = path.resolve(__dirname, "../../..");
dotenv.config({ path: path.join(projectRoot, ".env") });

/**
 * Mongoose connection singleton.
 *
 * In serverless/edge-adjacent deployments (and in dev with Vite HMR), this
 * module can be re-evaluated multiple times per process. We cache the
 * connection promise on `globalThis` so repeated calls to `connectDB()`
 * reuse the same underlying connection instead of opening a new one.
 */

declare global {
  // eslint-disable-next-line no-var
  var __learntubeMongoosePromise: Promise<typeof mongoose> | undefined;
}

export function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to your .env file (see .env.example).",
    );
  }

  if (!globalThis.__learntubeMongoosePromise) {
    mongoose.set("strictQuery", true);
    globalThis.__learntubeMongoosePromise = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB_NAME || "learntube",
    });
  }

  return globalThis.__learntubeMongoosePromise;
}