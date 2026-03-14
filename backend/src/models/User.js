import mongoose from "mongoose";

export const USER_ROLES = {
  ADMIN: "admin",
  ORGANIZER: "organizer",
  EXHIBITOR: "exhibitor",
  ATTENDEE: "attendee"
};

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      required: true
    },
    isApproved: { type: Boolean, default: true }, // for organizers: false until admin approves
    companyName: { type: String }, // for exhibitors / organizers
    companyLocation: { type: String }, // city / address for the company
    companyWebsite: { type: String }, // website or social link
    companyType: { type: String }, // industry / business type
    phone: { type: String },
    logo: { type: String }, // URL for exhibitor / organizer logo
    companyDescription: { type: String }, // company profile description
    createdAt: { type: Date, default: Date.now }
  },
  {
    timestamps: true
  }
);

export const User = mongoose.model("User", userSchema);

