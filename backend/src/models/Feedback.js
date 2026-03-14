import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, min: 1, max: 5 },
    comments: { type: String }
  },
  {
    timestamps: true
  }
);

export const Feedback = mongoose.model("Feedback", feedbackSchema);

