import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import expoRoutes from "./routes/expos.js";
import exhibitorRoutes from "./routes/exhibitors.js";
import attendeeRoutes from "./routes/attendees.js";
import scheduleRoutes from "./routes/schedule.js";
import feedbackRoutes from "./routes/feedback.js";
import adminRoutes from "./routes/admin.js";
import messageRoutes from "./routes/messages.js";
import { Expo } from "./models/Expo.js";
import { User } from "./models/User.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/api/stats", async (req, res) => {
  try {
    const [publishedExpos, exhibitorsCount, attendeesCount] = await Promise.all([
      Expo.countDocuments({ isPublished: true }),
      User.countDocuments({ role: "exhibitor" }),
      User.countDocuments({ role: "attendee" })
    ]);
    res.json({ publishedExpos, exhibitorsCount, attendeesCount });
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/expos", expoRoutes);
app.use("/api/exhibitors", exhibitorRoutes);
app.use("/api/attendees", attendeeRoutes);
app.use("/api/schedule", scheduleRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/messages", messageRoutes);

// Global error handler (fallback)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/event_system";

app.listen(PORT, async () => {
  await connectDB(MONGODB_URI);
  console.log(`🚀 Backend server running on port ${PORT}`);
});

