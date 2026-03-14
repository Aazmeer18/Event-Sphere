import mongoose from "mongoose";

const exhibitorApplicationSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
    exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    companyName: { type: String, required: true },
    products: { type: String },
    documents: [{ type: String }], // paths or URLs
    preferredBoothId: { type: mongoose.Schema.Types.ObjectId }, // optional booth preference
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    notes: { type: String }
  },
  {
    timestamps: true
  }
);

export const ExhibitorApplication = mongoose.model(
  "ExhibitorApplication",
  exhibitorApplicationSchema
);

