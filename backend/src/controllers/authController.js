const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { findUserByEmail, registerUser } = require("../models/authModel");
const { redisClient } = require("../config/redis");

const USER_CACHE_SECONDS = 3600; // 1 hour

// Helper: get user from Redis cache (if Redis is connected)
const getCachedUser = async (email) => {
  if (!redisClient.isReady) return null;
  try {
    const cached = await redisClient.get(`user:${email}`);
    return cached ? JSON.parse(cached) : null;
  } catch (err) {
    return null;
  }
};

// Helper: save user in Redis cache for 1 hour
const setCachedUser = async (email, user) => {
  if (!redisClient.isReady) return;
  try {
    await redisClient.set(`user:${email}`, JSON.stringify(user), {
      EX: USER_CACHE_SECONDS,
    });
  } catch (err) {
    console.warn("Redis set failed:", err.message);
  }
};

// Register
const register = async (req, res) => {
  try {
    const { name, email, password, organizationName } = req.body;

    if (!name || !email || !password || !organizationName) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check existing email
    const existingUser = await findUserByEmail(cleanEmail);
    if (existingUser) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    // Hash password and create user
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await registerUser(
      name,
      cleanEmail,
      hashedPassword,
      organizationName
    );

    // Clear old cache (if any) so next login gets fresh data
    if (redisClient.isReady) {
      await redisClient.del(`user:${cleanEmail}`);
    }

    res.status(201).json({
      message: "Registration successful",
      user,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Registration failed",
    });
  }
};

// Login
const Login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password required",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Check Redis cache first
    let user = await getCachedUser(cleanEmail);

    // 2. If not in Redis, fetch from PostgreSQL and save in Redis
    if (!user) {
      user = await findUserByEmail(cleanEmail);
      if (user) {
        await setCachedUser(cleanEmail, user);
      }
    }

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 4. Create JWT token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department || null,
        designation: user.designation || null,
        organization_id: user.organization_id,
      },
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Login failed",
    });
  }
};

module.exports = {
  register,
  Login,
};
