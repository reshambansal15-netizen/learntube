import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { connectDB } from "../db/mongoose";
import { ProgressModel } from "../models/Progress";
import { ActivityModel } from "../models/Activity";
import { authMiddleware } from "../auth/middleware";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD (UTC calendar day)
}

/** Full dashboard payload: stats, weekly activity, and the in-progress course. */
export const getDashboardData = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await connectDB();
    const userId = context.user._id;

    const [continueLearning, recentActivity] = await Promise.all([
      ProgressModel.findOne({ userId }).sort({ lastWatchedAt: -1 }),
      ActivityModel.find({ userId }).sort({ date: -1 }).limit(7),
    ]);

    // Build the last 7 calendar days (oldest → newest), defaulting to 0
    // minutes for any day with no logged activity.
    const byDate = new Map(recentActivity.map((a) => [a.date, a.minutes]));
    const week: Array<{ d: string; v: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setUTCDate(day.getUTCDate() - i);
      const key = dateKey(day);
      week.push({ d: DAY_LABELS[day.getUTCDay()], v: byDate.get(key) ?? 0 });
    }

    return {
      user: {
        name: context.user.name,
        streak: context.user.streak,
        xp: context.user.xp,
        skillLevel: context.user.skillLevel,
        achievementsUnlocked: context.user.achievementsUnlocked,
        upcomingRevisionSets: context.user.upcomingRevisionSets,
      },
      week,
      continueLearning: continueLearning
        ? {
            courseTitle: continueLearning.courseTitle,
            episodeLabel: continueLearning.episodeLabel ?? null,
            percentComplete: continueLearning.percentComplete,
            minutesLeft: continueLearning.minutesLeft,
          }
        : null,
    };
  });

/** Upsert progress on a course and log today's learning minutes (streak-safe). */
export const logProgress = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      courseTitle: z.string().trim().min(1),
      episodeLabel: z.string().trim().optional(),
      percentComplete: z.number().min(0).max(100),
      minutesLeft: z.number().min(0),
      minutesStudiedToday: z.number().min(0).default(0),
    }),
  )
  .handler(async ({ context, data }) => {
    await connectDB();
    const userId = context.user._id;

    await ProgressModel.findOneAndUpdate(
      { userId, courseTitle: data.courseTitle },
      {
        episodeLabel: data.episodeLabel,
        percentComplete: data.percentComplete,
        minutesLeft: data.minutesLeft,
        lastWatchedAt: new Date(),
      },
      { upsert: true },
    );

    if (data.minutesStudiedToday > 0) {
      const today = dateKey(new Date());
      await ActivityModel.findOneAndUpdate(
        { userId, date: today },
        { $inc: { minutes: data.minutesStudiedToday } },
        { upsert: true },
      );
    }

    return { ok: true };
  });
