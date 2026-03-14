import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, default: "" },
    body: { type: String, required: true },
    expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo" }, // context: which expo (e.g. support inquiry)
    readAt: { type: Date }
  },
  { timestamps: true }
);

export const Message = mongoose.model("Message", messageSchema);
