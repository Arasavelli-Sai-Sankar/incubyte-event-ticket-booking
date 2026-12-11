require("dotenv").config({ quiet: true });
const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const { connectDB } = require("../src/config/db");
const User = require("../src/models/User");

const TEST_DB_URI =
  process.env.MONGODB_URI_TEST ||
  "mongodb://127.0.0.1:27017/event_ticket_booking_test";

function futureDate(daysFromNow) {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

function pastDate(daysAgo) {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

describe("Events API", () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_key";
    await connectDB(TEST_DB_URI);
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }

    const admin = await User.create({
      name: "Admin User",
      email: "admin@stagepass.com",
      password: "AdminPassword123!",
      role: "admin",
    });

    const regularUser = await User.create({
      name: "Regular User",
      email: "user@stagepass.com",
      password: "UserPassword123!",
      role: "user",
    });

    adminToken = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    userToken = jwt.sign(
      { id: regularUser._id, role: regularUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe("POST /api/events", () => {
    const validEvent = {
      eventCode: "CON-2026-01",
      name: "Midnight Symphony Live",
      venue: "Royal Albert Hall",
      category: "concert",
      dateTime: futureDate(10),
      ticketPrice: 120,
      availableSeats: 200,
      description: "An unforgettable orchestral evening.",
    };

    test("allows admin to create a new event", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validEvent);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.event).toMatchObject({
        eventCode: "CON-2026-01",
        name: "Midnight Symphony Live",
        venue: "Royal Albert Hall",
        category: "concert",
        ticketPrice: 120,
        availableSeats: 200,
      });
    });

    test("forbids non-admin user from creating an event", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validEvent);

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
    });

    test("rejects unauthenticated request with 401", async () => {
      const res = await request(app).post("/api/events").send(validEvent);
      expect(res.statusCode).toBe(401);
    });

    test("rejects duplicate eventCode with 409", async () => {
      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validEvent);

      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...validEvent, name: "Duplicate Code Event" });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    test("validates negative price or seats", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...validEvent, ticketPrice: -10, availableSeats: -5 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/events & GET /api/events/search", () => {
    let upcomingConcertId;

    beforeEach(async () => {
      const r1 = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "CON-101",
          name: "Neon Nights Music Fest",
          venue: "Madison Square Garden",
          category: "concert",
          dateTime: futureDate(5),
          ticketPrice: 95,
          availableSeats: 150,
        });
      upcomingConcertId = r1.body.event?._id;

      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "CONF-202",
          name: "Global AI Summit",
          venue: "Moscone Center",
          category: "conference",
          dateTime: futureDate(15),
          ticketPrice: 299,
          availableSeats: 400,
        });

      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "OLD-001",
          name: "Past Jazz Gala",
          venue: "Blue Note Club",
          category: "concert",
          dateTime: pastDate(3),
          ticketPrice: 60,
          availableSeats: 20,
        });
    });

    test("GET /api/events returns only upcoming events sorted by date", async () => {
      const res = await request(app).get("/api/events");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events[0].eventCode).toBe("CON-101");
      expect(res.body.events[1].eventCode).toBe("CONF-202");
    });

    test("GET /api/events?includePast=true returns all events for admin", async () => {
      const res = await request(app)
        .get("/api/events?includePast=true")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events).toHaveLength(3);
    });

    test("GET /api/events/:id returns single event details", async () => {
      const res = await request(app).get(`/api/events/${upcomingConcertId}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.event.eventCode).toBe("CON-101");
    });

    test("GET /api/events/search filters by name, venue, category, date range, and price range", async () => {
      const byName = await request(app).get("/api/events/search?name=Neon");
      expect(byName.statusCode).toBe(200);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].eventCode).toBe("CON-101");

      const byVenue = await request(app).get("/api/events/search?venue=Moscone");
      expect(byVenue.statusCode).toBe(200);
      expect(byVenue.body.events).toHaveLength(1);
      expect(byVenue.body.events[0].eventCode).toBe("CONF-202");

      const byCategory = await request(app).get("/api/events/search?category=conference");
      expect(byCategory.statusCode).toBe(200);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].eventCode).toBe("CONF-202");

      const byPrice = await request(app).get("/api/events/search?minPrice=200&maxPrice=350");
      expect(byPrice.statusCode).toBe(200);
      expect(byPrice.body.events).toHaveLength(1);
      expect(byPrice.body.events[0].eventCode).toBe("CONF-202");

      const start = futureDate(10);
      const end = futureDate(20);
      const byDate = await request(app).get(
        `/api/events/search?startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`
      );
      expect(byDate.statusCode).toBe(200);
      expect(byDate.body.events).toHaveLength(1);
      expect(byDate.body.events[0].eventCode).toBe("CONF-202");
    });
  });

  describe("PUT /api/events/:id, DELETE /api/events/:id & POST /api/events/:id/add-seats", () => {
    let eventId;
    let secondEventId;

    beforeEach(async () => {
      const r1 = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "SPT-301",
          name: "Championship Finals",
          venue: "Wembley Stadium",
          category: "sports",
          dateTime: futureDate(12),
          ticketPrice: 150,
          availableSeats: 100,
        });
      eventId = r1.body.event?._id;

      const r2 = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "THT-401",
          name: "Hamlet Revival",
          venue: "Globe Theatre",
          category: "theatre",
          dateTime: futureDate(20),
          ticketPrice: 80,
          availableSeats: 60,
        });
      secondEventId = r2.body.event?._id;
    });

    test("admin can update an event", async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ticketPrice: 175, venue: "O2 Arena" });

      expect(res.statusCode).toBe(200);
      expect(res.body.event.ticketPrice).toBe(175);
      expect(res.body.event.venue).toBe("O2 Arena");
    });

    test("rejects updating eventCode to an existing code", async () => {
      const res = await request(app)
        .put(`/api/events/${secondEventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventCode: "SPT-301" });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    test("forbids non-admin from updating or deleting event", async () => {
      const putRes = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ ticketPrice: 10 });
      expect(putRes.statusCode).toBe(403);

      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(delRes.statusCode).toBe(403);
    });

    test("admin can delete an event", async () => {
      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      const getRes = await request(app).get(`/api/events/${eventId}`);
      expect(getRes.statusCode).toBe(404);
    });

    test("admin can add seats to an event", async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.event.availableSeats).toBe(150);
    });

    test("rejects invalid add-seats quantity and non-admin callers", async () => {
      const badQty = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badQty.statusCode).toBe(400);

      const forbidden = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ seats: 20 });
      expect(forbidden.statusCode).toBe(403);
    });
  });
});
