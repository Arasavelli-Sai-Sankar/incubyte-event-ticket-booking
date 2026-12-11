require("dotenv").config({ quiet: true });
const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const app = require("../src/app");
const { connectDB } = require("../src/config/db");

const TEST_DB_URI =
  process.env.MONGODB_URI_TEST ||
  "mongodb://127.0.0.1:27017/event_ticket_booking_test";

describe("Authentication API", () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_key";
    await connectDB(TEST_DB_URI);
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe("POST /api/auth/register", () => {
    test("registers a new user with hashed password and returns JWT", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Alice Johnson",
        email: "alice@example.com",
        password: "Password123!",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: "Alice Johnson",
        email: "alice@example.com",
        role: "user",
      });
      expect(res.body.user.password).toBeUndefined();

      // Verify password is stored hashed in MongoDB
      const User = require("../src/models/User");
      const savedUser = await User.findOne({ email: "alice@example.com" }).select("+password");
      expect(savedUser).not.toBeNull();
      expect(savedUser.password).not.toBe("Password123!");
      const isMatch = await bcrypt.compare("Password123!", savedUser.password);
      expect(isMatch).toBe(true);
    });

    test("prevents privilege escalation when role=admin is passed on register", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Mallory",
        email: "mallory@example.com",
        password: "Password123!",
        role: "admin",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.user.role).toBe("user");
    });

    test("rejects duplicate email registration", async () => {
      await request(app).post("/api/auth/register").send({
        name: "Alice",
        email: "alice@example.com",
        password: "Password123!",
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Alice Two",
        email: "ALICE@example.com",
        password: "Password123!",
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    test("validates required registration fields", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "",
        email: "not-an-email",
        password: "123",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send({
        name: "Bob Smith",
        email: "bob@example.com",
        password: "SecretPassword1!",
      });
    });

    test("logs in valid user and returns JWT", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "bob@example.com",
        password: "SecretPassword1!",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe("bob@example.com");
      expect(res.body.user.password).toBeUndefined();
    });

    test("rejects invalid password with 401", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "bob@example.com",
        password: "WrongPassword",
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test("rejects non-existent user with 401", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "nobody@example.com",
        password: "SecretPassword1!",
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/auth/me (JWT protection)", () => {
    test("rejects missing token with 401", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test("rejects invalid token with 401", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid.token.here");

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test("returns authenticated user profile for valid token", async () => {
      const reg = await request(app).post("/api/auth/register").send({
        name: "Clara",
        email: "clara@example.com",
        password: "Password123!",
      });

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${reg.body.token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user).toMatchObject({
        name: "Clara",
        email: "clara@example.com",
        role: "user",
      });
    });
  });
});
