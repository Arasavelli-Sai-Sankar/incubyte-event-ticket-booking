const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function register(req, res) {
  const { name, email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists",
    });
  }

  // Always create public registrations with standard "user" role
  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role: "user",
  });

  const token = signToken(user);

  return res.status(201).json({
    success: true,
    token,
    user: serializeUser(user),
  });
}

async function login(req, res) {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const token = signToken(user);

  return res.status(200).json({
    success: true,
    token,
    user: serializeUser(user),
  });
}

async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
}

module.exports = { register, login, getMe };
