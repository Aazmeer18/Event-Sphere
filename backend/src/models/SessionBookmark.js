import mongoose from "mongoose";

const sessionBookmarkSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expoId: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, required: true }
  },
  { timestamps: true }
);

sessionBookmarkSchema.index({ user: 1, expoId: 1, sessionId: 1 }, { unique: true });

export const SessionBookmark = mongoose.model("SessionBookmark", sessionBookmarkSchema);
