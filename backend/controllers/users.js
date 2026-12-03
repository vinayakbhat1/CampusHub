import User from "../models/User.js";
import { HttpError, asyncHandler, isId, str } from "../utils/http.js";

export const getUser = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, "User not found");
  const user = await User.findById(req.params.id).select("name bio createdAt").lean();
  if (!user) throw new HttpError(404, "User not found");
  res.json(user);
});

export const updateMe = asyncHandler(async (req, res) => {
  const name = str(req.body.name);
  const bio = str(req.body.bio);
  if (name.length < 2 || name.length > 60) throw new HttpError(400, "Name must be 2–60 characters");
  if (bio.length > 300) throw new HttpError(400, "Bio must be 300 characters or fewer");

  req.user.name = name;
  req.user.bio = bio;
  await req.user.save();
  const { _id, email, createdAt } = req.user;
  res.json({ _id, name, email, bio, createdAt });
});
