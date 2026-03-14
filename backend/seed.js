import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./src/config/db.js";
import { User } from "./src/models/User.js";
import { Expo } from "./src/models/Expo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

async function seed() {
  const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/event_system";
  await connectDB(MONGODB_URI);

  let admin = await User.findOne({ role: "admin" });
  if (!admin) {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@eventsphere.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const bcrypt = await import("bcryptjs");
    const hash = await bcrypt.default.hash(adminPassword, 10);
    admin = await User.create({
      name: "Super Admin",
      email: adminEmail,
      passwordHash: hash,
      role: "admin"
    });
    console.log("Created admin user:", admin.email);
  }

  const force = process.argv.includes("--force");
  const existing = await Expo.countDocuments();
  if (existing > 0 && !force) {
    console.log("Expos already exist, skipping seed. Run with --force to delete and re-seed: npm run seed -- --force");
    process.exit(0);
  }
  if (existing > 0 && force) {
    await Expo.deleteMany({});
    console.log("Deleted existing expos. Seeding...");
  }

  const exposData = [
    {
      title: "Tech Innovation Summit 2026",
      description: "Explore the latest in AI, cloud computing, and digital transformation with industry leaders.",
      date: new Date("2026-03-15"),
      location: "Convention Center A, San Francisco",
      theme: "Technology",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "A-01", location: "Hall A", size: "10x10", price: 2500, status: "available" },
        { label: "A-02", location: "Hall A", size: "10x10", price: 2500, status: "available" },
        { label: "A-03", location: "Hall A", size: "20x20", price: 5000, status: "available" },
        { label: "B-01", location: "Hall B", size: "10x10", price: 2200, status: "available" }
      ],
      sessions: [
        { title: "AI & Machine Learning Keynote", description: "Latest breakthroughs in AI and ML.", speaker: "Dr. Amanda Lee", location: "Main Hall", startTime: new Date("2026-03-15T10:00:00"), endTime: new Date("2026-03-15T11:30:00"), capacity: 500 },
        { title: "Green Energy Solutions Panel", description: "Discussion on the future of green tech.", speaker: "Panel: Industry Leaders", location: "Room B2", startTime: new Date("2026-03-15T11:45:00"), endTime: new Date("2026-03-15T12:45:00"), capacity: 350 },
        { title: "Startup Pitch Competition", description: "Watch innovative startups pitch to VCs.", speaker: "Selected Founders", location: "Stage A", startTime: new Date("2026-03-15T14:00:00"), endTime: new Date("2026-03-15T16:00:00"), capacity: 300 }
      ]
    },
    {
      title: "Global Trade Fair",
      description: "International trade exhibition featuring companies from 40+ countries.",
      date: new Date("2026-04-05"),
      location: "Expo Hall B, New York",
      theme: "Trade",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "C-01", location: "Hall C", size: "10x10", price: 3000, status: "available" },
        { label: "C-02", location: "Hall C", size: "10x10", price: 3000, status: "available" }
      ],
      sessions: [
        { title: "Opening Ceremony", speaker: "Event Organizers", location: "Main Stage", startTime: new Date("2026-04-05T09:00:00"), endTime: new Date("2026-04-05T10:00:00"), capacity: 1000 },
        { title: "Networking Mixer", description: "Connect with fellow professionals.", speaker: "Open Event", location: "Lounge Area", startTime: new Date("2026-04-05T17:00:00"), endTime: new Date("2026-04-05T19:00:00"), capacity: 400 }
      ]
    },
    {
      title: "Healthcare & Wellness Expo",
      description: "Discover innovations in healthcare technology, wellness products, and medical devices.",
      date: new Date("2026-05-01"),
      location: "Grand Arena, Chicago",
      theme: "Healthcare",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "D-01", location: "Hall D", size: "10x10", price: 2800, status: "available" },
        { label: "D-02", location: "Hall D", size: "10x10", price: 2800, status: "available" },
        { label: "D-03", location: "Hall D", size: "15x15", price: 4200, status: "available" }
      ],
      sessions: [
        { title: "Health Tech Innovation Workshop", description: "Hands-on workshop on wearable devices and health AI.", speaker: "Prof. Chen Wei", location: "Workshop Room 1", startTime: new Date("2026-05-01T09:00:00"), endTime: new Date("2026-05-01T10:30:00"), capacity: 200 }
      ]
    },
    {
      title: "Food & Beverage Expo 2026",
      description: "Meet suppliers, taste new products, and network with F&B industry leaders from across the region.",
      date: new Date("2026-05-20"),
      location: "Metro Convention Center, Toronto",
      theme: "Food & Beverage",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "F-01", location: "Food Hall", size: "8x8", price: 1800, status: "available" },
        { label: "F-02", location: "Food Hall", size: "8x8", price: 1800, status: "available" },
        { label: "F-03", location: "Beverage Zone", size: "10x10", price: 2200, status: "available" }
      ],
      sessions: [
        { title: "Trends in Plant-Based Foods", speaker: "Chef Maria Santos", location: "Stage 1", startTime: new Date("2026-05-20T10:00:00"), endTime: new Date("2026-05-20T11:00:00"), capacity: 250 },
        { title: "Craft Beverage Tasting", description: "Sample award-winning craft drinks.", speaker: "Beverage Experts", location: "Tasting Room", startTime: new Date("2026-05-20T14:00:00"), endTime: new Date("2026-05-20T16:00:00"), capacity: 100 }
      ]
    },
    {
      title: "Automotive & EV Summit",
      description: "Electric vehicles, autonomous driving, and the future of mobility under one roof.",
      date: new Date("2026-06-10"),
      location: "Auto Park Arena, Detroit",
      theme: "Automotive",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "EV-01", location: "EV Pavilion", size: "20x20", price: 8000, status: "available" },
        { label: "EV-02", location: "EV Pavilion", size: "15x15", price: 5500, status: "available" },
        { label: "EV-03", location: "Tech Zone", size: "10x10", price: 3500, status: "available" }
      ],
      sessions: [
        { title: "Future of Electric Mobility", speaker: "Industry Keynotes", location: "Main Arena", startTime: new Date("2026-06-10T09:00:00"), endTime: new Date("2026-06-10T10:30:00"), capacity: 800 },
        { title: "Battery Tech Deep Dive", description: "Next-gen battery technologies.", speaker: "Dr. James Park", location: "Tech Theater", startTime: new Date("2026-06-10T11:00:00"), endTime: new Date("2026-06-10T12:00:00"), capacity: 300 }
      ]
    },
    {
      title: "Fashion & Lifestyle Week",
      description: "Runway shows, designer showcases, and retail trends from top brands worldwide.",
      date: new Date("2026-06-25"),
      location: "Fashion District Hall, Los Angeles",
      theme: "Fashion",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "FW-01", location: "Runway Area", size: "12x12", price: 4500, status: "available" },
        { label: "FW-02", location: "Runway Area", size: "12x12", price: 4500, status: "available" },
        { label: "FW-03", location: "Pop-up Zone", size: "6x6", price: 1200, status: "available" }
      ],
      sessions: [
        { title: "Opening Runway Show", speaker: "Featured Designers", location: "Main Runway", startTime: new Date("2026-06-25T18:00:00"), endTime: new Date("2026-06-25T20:00:00"), capacity: 600 },
        { title: "Sustainable Fashion Panel", description: "Eco-friendly materials and practices.", speaker: "Sustainability Leaders", location: "Conference Room A", startTime: new Date("2026-06-25T11:00:00"), endTime: new Date("2026-06-25T12:30:00"), capacity: 200 }
      ]
    },
    {
      title: "Education & EdTech Conference",
      description: "K-12, higher ed, and corporate training solutions. Meet edtech startups and institutions.",
      date: new Date("2026-07-08"),
      location: "Education Center, Boston",
      theme: "Education",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "ED-01", location: "Startup Alley", size: "8x8", price: 1500, status: "available" },
        { label: "ED-02", location: "Startup Alley", size: "8x8", price: 1500, status: "available" },
        { label: "ED-03", location: "Enterprise Zone", size: "15x15", price: 4000, status: "available" }
      ],
      sessions: [
        { title: "Keynote: Future of Learning", speaker: "Dr. Sarah Kim", location: "Main Hall", startTime: new Date("2026-07-08T09:00:00"), endTime: new Date("2026-07-08T10:00:00"), capacity: 500 },
        { title: "EdTech Demo Hour", description: "Live product demos from exhibitors.", speaker: "Exhibitors", location: "Demo Theater", startTime: new Date("2026-07-08T14:00:00"), endTime: new Date("2026-07-08T15:00:00"), capacity: 150 }
      ]
    },
    {
      title: "Real Estate & Property Expo",
      description: "Developers, brokers, and proptech companies. Find investment opportunities and new projects.",
      date: new Date("2026-07-22"),
      location: "Convention Center, Miami",
      theme: "Real Estate",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "RE-01", location: "Developer Row", size: "10x10", price: 3200, status: "available" },
        { label: "RE-02", location: "Developer Row", size: "10x10", price: 3200, status: "available" },
        { label: "RE-03", location: "Proptech Zone", size: "8x8", price: 2000, status: "available" }
      ],
      sessions: [
        { title: "Market Outlook 2026", speaker: "Leading Analysts", location: "Grand Ballroom", startTime: new Date("2026-07-22T10:00:00"), endTime: new Date("2026-07-22T11:30:00"), capacity: 400 },
        { title: "Proptech Innovation Showcase", description: "Smart buildings and PropTech.", speaker: "Tech Founders", location: "Room C", startTime: new Date("2026-07-22T13:00:00"), endTime: new Date("2026-07-22T14:30:00"), capacity: 180 }
      ]
    },
    {
      title: "Gaming & Esports Festival",
      description: "Indie and AAA games, esports tournaments, cosplay, and gaming hardware. Don't miss the action.",
      date: new Date("2026-08-15"),
      location: "Arena Stadium, Las Vegas",
      theme: "Gaming",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "G-01", location: "Indie Zone", size: "6x6", price: 900, status: "available" },
        { label: "G-02", location: "Indie Zone", size: "6x6", price: 900, status: "available" },
        { label: "G-03", location: "AAA Pavilion", size: "20x20", price: 12000, status: "available" }
      ],
      sessions: [
        { title: "Esports Finals", speaker: "Pro Teams", location: "Main Stage", startTime: new Date("2026-08-15T16:00:00"), endTime: new Date("2026-08-15T20:00:00"), capacity: 2000 },
        { title: "Indie Dev Roundtable", description: "Funding and publishing for indies.", speaker: "Publishers & Devs", location: "Dev Lounge", startTime: new Date("2026-08-15T11:00:00"), endTime: new Date("2026-08-15T12:00:00"), capacity: 120 }
      ]
    },
    {
      title: "FinTech & Banking Summit",
      description: "Digital banking, payments, crypto, and regtech. Network with C-level executives and innovators.",
      date: new Date("2026-09-05"),
      location: "Financial District Hall, London",
      theme: "FinTech",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "FT-01", location: "Startup Hub", size: "8x8", price: 3500, status: "available" },
        { label: "FT-02", location: "Enterprise Zone", size: "15x15", price: 7500, status: "available" }
      ],
      sessions: [
        { title: "Digital Payments Keynote", speaker: "Banking Leaders", location: "Main Stage", startTime: new Date("2026-09-05T09:00:00"), endTime: new Date("2026-09-05T10:00:00"), capacity: 600 },
        { title: "RegTech & Compliance", description: "Navigating regulations in fintech.", speaker: "Compliance Experts", location: "Room 2", startTime: new Date("2026-09-05T11:00:00"), endTime: new Date("2026-09-05T12:00:00"), capacity: 200 }
      ]
    },
    {
      title: "Agriculture & AgTech Expo",
      description: "Precision farming, agtech startups, and sustainable agriculture. For farmers and agribusiness.",
      date: new Date("2026-09-20"),
      location: "Agri Complex, Dallas",
      theme: "Agriculture",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "AG-01", location: "Indoor Pavilion", size: "10x10", price: 1800, status: "available" },
        { label: "AG-02", location: "Indoor Pavilion", size: "10x10", price: 1800, status: "available" },
        { label: "AG-03", location: "Outdoor Demo", size: "15x15", price: 2500, status: "available" }
      ],
      sessions: [
        { title: "Precision Agriculture Workshop", speaker: "AgTech Experts", location: "Workshop Hall", startTime: new Date("2026-09-20T09:00:00"), endTime: new Date("2026-09-20T10:30:00"), capacity: 300 },
        { title: "Sustainable Farming Panel", description: "Soil health and water management.", speaker: "Farm Leaders", location: "Room A", startTime: new Date("2026-09-20T14:00:00"), endTime: new Date("2026-09-20T15:30:00"), capacity: 150 }
      ]
    },
    {
      title: "Travel & Tourism Expo",
      description: "Destinations, airlines, hotels, and tour operators. Plan your next trip and meet industry pros.",
      date: new Date("2026-10-10"),
      location: "Travel Hub, Dubai",
      theme: "Travel",
      createdBy: admin._id,
      isPublished: true,
      booths: [
        { label: "TR-01", location: "Destination Zone", size: "10x10", price: 4000, status: "available" },
        { label: "TR-02", location: "Destination Zone", size: "10x10", price: 4000, status: "available" },
        { label: "TR-03", location: "Tech & OTAs", size: "8x8", price: 2800, status: "available" }
      ],
      sessions: [
        { title: "Future of Travel Keynote", speaker: "Industry CEOs", location: "Main Hall", startTime: new Date("2026-10-10T10:00:00"), endTime: new Date("2026-10-10T11:00:00"), capacity: 700 },
        { title: "Sustainable Tourism", description: "Eco-friendly travel and destinations.", speaker: "Sustainability Advocates", location: "Green Room", startTime: new Date("2026-10-10T13:00:00"), endTime: new Date("2026-10-10T14:00:00"), capacity: 250 }
      ]
    }
  ];

  for (const expo of exposData) {
    await Expo.create(expo);
    console.log("Created expo:", expo.title);
  }

  console.log(`\nSeed done. ${exposData.length} published expos are now in the database. Refresh the Events page to see them.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
