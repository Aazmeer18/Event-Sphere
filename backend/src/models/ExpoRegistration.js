import mongoose from "mongoose";

const expoRegistrationSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

expoRegistrationSchema.index({ expo: 1, user: 1 }, { unique: true });

export const ExpoRegistration = mongoose.model("ExpoRegistration", expoRegistrationSchema);
