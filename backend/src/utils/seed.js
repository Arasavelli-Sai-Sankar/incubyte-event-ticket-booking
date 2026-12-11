require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const User = require("../models/User");
const Event = require("../models/Event");

function daysFromNow(days, hour = 19) {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  date.setHours(hour, 0, 0, 0);
  return date;
}

const sampleEvents = [
  {
    eventCode: "CON-2026-01",
    name: "Aurora Synth & Symphony Live",
    venue: "Royal Opera House, Mumbai",
    category: "concert",
    dateTime: daysFromNow(5, 20),
    ticketPrice: 129,
    availableSeats: 180,
    imageUrl:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80",
    description:
      "An immersive live fusion of electronic synthesizers and a 40-piece chamber orchestra with custom visual projections.",
  },
  {
    eventCode: "CONF-2026-02",
    name: "Global AI & Systems Architecture Summit",
    venue: "Bangalore International Exhibition Centre",
    category: "conference",
    dateTime: daysFromNow(9, 9),
    ticketPrice: 249,
    availableSeats: 320,
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    description:
      "Keynotes, live architecture deep-dives, and hands-on engineering sessions led by builders across cloud and AI.",
  },
  {
    eventCode: "SPT-2026-03",
    name: "Premier T20 Floodlight Clash",
    venue: "M. Chinnaswamy Stadium, Bengaluru",
    category: "sports",
    dateTime: daysFromNow(12, 19),
    ticketPrice: 85,
    availableSeats: 14,
    imageUrl:
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80",
    description:
      "High-voltage floodlit evening showdown featuring top franchise rosters, fan zones, and live halftime entertainment.",
  },
  {
    eventCode: "THT-2026-04",
    name: "The Glass Menagerie — Revival",
    venue: "Prithvi Theatre, Mumbai",
    category: "theatre",
    dateTime: daysFromNow(15, 18),
    ticketPrice: 65,
    availableSeats: 75,
    imageUrl:
      "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80",
    description:
      "An intimate, critically acclaimed stage revival exploring memory, ambition, and family bonds under warm stagecraft.",
  },
  {
    eventCode: "CON-2026-05",
    name: "Indie Echoes Sunset Festival",
    venue: "Jawaharlal Nehru Stadium Grounds, Delhi",
    category: "concert",
    dateTime: daysFromNow(21, 17),
    ticketPrice: 99,
    availableSeats: 420,
    imageUrl:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80",
    description:
      "Two open-air stages hosting 12 indie bands, artisanal food alleys, and acoustic sunset sets.",
  },
  {
    eventCode: "CONF-2026-06",
    name: "Design & Product Craft Forum",
    venue: "HICC Novotel, Hyderabad",
    category: "conference",
    dateTime: daysFromNow(28, 10),
    ticketPrice: 179,
    availableSeats: 9,
    imageUrl:
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
    description:
      "A single-track gathering for product designers, design engineers, and startup founders focused on craft and systems.",
  },
  {
    eventCode: "SPT-2026-07",
    name: "Midnight Urban Half-Marathon",
    venue: "Marine Drive Promenade, Mumbai",
    category: "sports",
    dateTime: daysFromNow(34, 21),
    ticketPrice: 45,
    availableSeats: 0,
    imageUrl:
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80",
    description:
      "Scenic coastal night run with illuminated pace zones, hydration stations, and finisher festival.",
  },
  {
    eventCode: "THT-2026-08",
    name: "Stand-Up & Improv Gala Night",
    venue: "Kamani Auditorium, New Delhi",
    category: "theatre",
    dateTime: daysFromNow(40, 20),
    ticketPrice: 55,
    availableSeats: 110,
    imageUrl:
      "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1200&q=80",
    description:
      "Two hours of razor-sharp stand-up sets and unscripted audience improv from national headliners.",
  },
];

async function seedDatabase() {
  await connectDB();

  const existingAdmin = await User.findOne({ email: "admin@stagepass.com" });
  if (!existingAdmin) {
    await User.create({
      name: "StagePass Admin",
      email: "admin@stagepass.com",
      password: "Admin123!",
      role: "admin",
    });
    console.log("Created admin user: admin@stagepass.com / Admin123!");
  }

  const existingUser = await User.findOne({ email: "alex@stagepass.com" });
  if (!existingUser) {
    await User.create({
      name: "Alex Rivera",
      email: "alex@stagepass.com",
      password: "User123!",
      role: "user",
    });
    console.log("Created demo user: alex@stagepass.com / User123!");
  }

  for (const eventData of sampleEvents) {
    await Event.findOneAndUpdate(
      { eventCode: eventData.eventCode },
      { $setOnInsert: eventData },
      { upsert: true, returnDocument: "after" }
    );
  }

  console.log(`Seeded ${sampleEvents.length} sample events (upsert-safe).`);
  await mongoose.connection.close();
}

seedDatabase().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
