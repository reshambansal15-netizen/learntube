import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const progressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    courseTitle: { type: String, required: true, trim: true },
    episodeLabel: { type: String, trim: true }, // e.g. "Ep. 4"
    percentComplete: { type: Number, required: true, min: 0, max: 100 },
    minutesLeft: { type: Number, required: true, min: 0 },
    lastWatchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// One row per (user, course) pair — resuming a course updates the same row.
progressSchema.index({ userId: 1, courseTitle: 1 }, { unique: true });

export type ProgressDoc = InferSchemaType<typeof progressSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ProgressModel: Model<ProgressDoc> =
  (mongoose.models.Progress as Model<ProgressDoc>) ||
  mongoose.model<ProgressDoc>("Progress", progressSchema);
