require("dotenv").config({ quiet: true });
const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const { connectDB } = require("../src/config/db");
const User = require("../src/models/User");
const Event = require("../src/models/Event");

const TEST_DB_URI =
  process.env.MONGODB_URI_TEST ||
  "mongodb://127.0.0.1:27017/event_ticket_booking_test";

function futureDate(daysFromNow) {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
}

function pastDate(daysAgo) {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
}

describe("Bookings & Cancellation API", () => {
  let adminToken;
  let userToken;
  let otherUserToken;
  let upcomingEvent;
  let pastEvent;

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
      name: "Admin",
      email: "admin@stagepass.com",
      password: "Password123!",
      role: "admin",
    });
    const user1 = await User.create({
      name: "Alice",
      email: "alice@stagepass.com",
      password: "Password123!",
      role: "user",
    });
    const user2 = await User.create({
      name: "Bob",
      email: "bob@stagepass.com",
      password: "Password123!",
      role: "user",
    });

    adminToken = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    userToken = jwt.sign(
      { id: user1._id, role: user1.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    otherUserToken = jwt.sign(
      { id: user2._id, role: user2.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    upcomingEvent = await Event.create({
      eventCode: "BK-100",
      name: "Indie Rock Showcase",
      venue: "Fillmore Auditorium",
      category: "concert",
      dateTime: futureDate(7),
      ticketPrice: 50,
      availableSeats: 5,
    });

    pastEvent = await Event.create({
      eventCode: "BK-PAST",
      name: "Yesterday Expo",
      venue: "Convention Hall",
      category: "conference",
      dateTime: pastDate(1),
      ticketPrice: 40,
      availableSeats: 25,
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe("POST /api/events/:id/book", () => {
    test("books tickets, calculates totalPrice, and reduces availableSeats", async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.booking).toMatchObject({
        tickets: 2,
        totalPrice: 100,
        status: "confirmed",
      });
      expect(res.body.booking.bookingDate).toBeDefined();

      const updatedEvent = await Event.findById(upcomingEvent._id);
      expect(updatedEvent.availableSeats).toBe(3);
    });

    test("rejects booking without authentication", async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .send({ tickets: 1 });

      expect(res.statusCode).toBe(401);
    });

    test("rejects invalid ticket counts (0, negative, decimal) without changing seats", async () => {
      for (const badQty of [0, -2, 1.5, "two"]) {
        const res = await request(app)
          .post(`/api/events/${upcomingEvent._id}/book`)
          .set("Authorization", `Bearer ${userToken}`)
          .send({ tickets: badQty });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
      }

      const unchanged = await Event.findById(upcomingEvent._id);
      expect(unchanged.availableSeats).toBe(5);
    });

    test("rejects booking past events without changing seats", async () => {
      const res = await request(app)
        .post(`/api/events/${pastEvent._id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);

      const unchanged = await Event.findById(pastEvent._id);
      expect(unchanged.availableSeats).toBe(25);
    });

    test("rejects booking more tickets than available seats", async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 6 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);

      const unchanged = await Event.findById(upcomingEvent._id);
      expect(unchanged.availableSeats).toBe(5);
    });

    test("prevents overbooking under concurrent requests (atomic seat decrement)", async () => {
      // 5 seats total; fire 3 concurrent requests for 2 tickets each (total 6 requested)
      const [r1, r2, r3] = await Promise.all([
        request(app)
          .post(`/api/events/${upcomingEvent._id}/book`)
          .set("Authorization", `Bearer ${userToken}`)
          .send({ tickets: 2 }),
        request(app)
          .post(`/api/events/${upcomingEvent._id}/book`)
          .set("Authorization", `Bearer ${otherUserToken}`)
          .send({ tickets: 2 }),
        request(app)
          .post(`/api/events/${upcomingEvent._id}/book`)
          .set("Authorization", `Bearer ${userToken}`)
          .send({ tickets: 2 }),
      ]);

      const successes = [r1, r2, r3].filter((r) => r.statusCode === 201);
      const failures = [r1, r2, r3].filter((r) => r.statusCode === 400);

      expect(successes).toHaveLength(2);
      expect(failures).toHaveLength(1);

      const updatedEvent = await Event.findById(upcomingEvent._id);
      expect(updatedEvent.availableSeats).toBe(1);
    });
  });

  describe("GET /api/bookings/me", () => {
    test("returns only the logged-in user's booking history with event details", async () => {
      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set("Authorization", `Bearer ${otherUserToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0]).toMatchObject({
        tickets: 2,
        totalPrice: 100,
        status: "confirmed",
      });
      expect(res.body.bookings[0].event.name).toBe("Indie Rock Showcase");
    });
  });

  describe("POST /api/bookings/:id/cancel", () => {
    let bookingId;

    beforeEach(async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 3 });
      bookingId = bookRes.body.booking?._id;
    });

    test("allows booking owner to cancel before event starts and restores seats", async () => {
      const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.booking.status).toBe("cancelled");

      const updatedEvent = await Event.findById(upcomingEvent._id);
      expect(updatedEvent.availableSeats).toBe(5);
    });

    test("prevents cancelling another user's booking", async () => {
      const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${otherUserToken}`);

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);

      const updatedEvent = await Event.findById(upcomingEvent._id);
      expect(updatedEvent.availableSeats).toBe(2);
    });

    test("prevents duplicate cancellation and double seat restoration", async () => {
      const first = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(first.statusCode).toBe(200);

      const second = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(second.statusCode).toBe(400);

      const updatedEvent = await Event.findById(upcomingEvent._id);
      expect(updatedEvent.availableSeats).toBe(5);
    });

    test("prevents cancelling a booking after the event has started", async () => {
      // Move event date into the past after booking was created
      await Event.findByIdAndUpdate(upcomingEvent._id, {
        dateTime: pastDate(1),
      });

      const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/bookings/admin/stats", () => {
    test("returns live statistics for admin and forbids regular users", async () => {
      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const userRes = await request(app)
        .get("/api/bookings/admin/stats")
        .set("Authorization", `Bearer ${userToken}`);
      expect(userRes.statusCode).toBe(403);

      const adminRes = await request(app)
        .get("/api/bookings/admin/stats")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(adminRes.statusCode).toBe(200);
      expect(adminRes.body.stats).toMatchObject({
        totalEvents: 2,
        upcomingEvents: 1,
        totalBookings: 1,
        confirmedBookings: 1,
        totalTicketsSold: 2,
        totalRevenue: 100,
      });
    });
  });
});
