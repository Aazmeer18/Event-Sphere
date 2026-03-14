import mongoose from "mongoose";

const sessionReminderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expoId: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, required: true },
    remindAt: { type: Date, required: true }
  },
  { timestamps: true }
);

sessionReminderSchema.index({ user: 1, expoId: 1, sessionId: 1 }, { unique: true });

export const SessionReminder = mongoose.model("SessionReminder", sessionReminderSchema);
