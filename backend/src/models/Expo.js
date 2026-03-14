import mongoose from "mongoose";

const boothSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    location: { type: String }, // e.g., "Hall A - A12"
    size: { type: String },
    price: { type: Number },
    exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // assigned exhibitor
    status: {
      type: String,
      enum: ["available", "reserved", "occupied"],
      default: "available"
    },
    productsDescription: { type: String }, // exhibitor-managed: products/services at booth
    staffInfo: { type: String } // exhibitor-managed: staff info
  },
  { _id: true }
);

const sessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    speaker: { type: String },
    location: { type: String },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    capacity: { type: Number },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
  },
  { _id: true }
);

const expoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    theme: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    booths: [boothSchema],
    sessions: [sessionSchema],
    isPublished: { type: Boolean, default: false }
  },
  {
    timestamps: true
  }
);

export const Expo = mongoose.model("Expo", expoSchema);

