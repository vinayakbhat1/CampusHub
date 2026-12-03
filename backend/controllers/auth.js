import User from "../models/User.js";
import { signToken } from "../middleware/auth.js";
import { config } from "../config/env.js";
import { HttpError, asyncHandler, str } from "../utils/http.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const dto = (u) => ({ _id: u._id, name: u.name, email: u.email, bio: u.bio, createdAt: u.createdAt });

export const register = asyncHandler(async (req, res) => {
  const name = str(req.body.name);
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (name.length < 2 || name.length > 60) throw new HttpError(400, "Name must be 2–60 characters");
  if (!EMAIL_RE.test(email)) throw new HttpError(400, "Enter a valid email");
  if (config.allowedEmailDomain && !email.endsWith(`@${config.allowedEmailDomain}`)) {
    throw new HttpError(400, `Please sign up with your @${config.allowedEmailDomain} email`);
  }
  if (password.length < 8 || password.length > 72) throw new HttpError(400, "Password must be 8–72 characters");
  if (await User.exists({ email })) throw new HttpError(409, "An account with this email already exists");

  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user: dto(user) });
});

export const login = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!email || !password) throw new HttpError(400, "Email and password are required");

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) throw new HttpError(401, "Invalid email or password");

  res.json({ token: signToken(user._id), user: dto(user) });
});

export const me = (req, res) => res.json(dto(req.user));
