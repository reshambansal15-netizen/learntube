import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const activitySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    // Stored as a UTC calendar-day string (YYYY-MM-DD) so a day's total is a
    // simple upsert regardless of time-of-day writes.
    date: { type: String, required: true },
    minutes: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true },
);

activitySchema.index({ userId: 1, date: 1 }, { unique: true });

export type ActivityDoc = InferSchemaType<typeof activitySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ActivityModel: Model<ActivityDoc> =
  (mongoose.models.Activity as Model<ActivityDoc>) ||
  mongoose.model<ActivityDoc>("Activity", activitySchema);
