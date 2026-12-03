import Post from "../models/Post.js";
import { HttpError, asyncHandler, isId, str } from "../utils/http.js";

const emit = (req, event, payload) => req.app.get("io")?.emit(event, payload);

export const listPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("author", "name")
    .populate("comments.author", "name")
    .lean();
  res.json(posts);
});

export const createPost = asyncHandler(async (req, res) => {
  const content = str(req.body.content);
  if (!content) throw new HttpError(400, "Post cannot be empty");
  if (content.length > 2000) throw new HttpError(400, "Post must be 2000 characters or fewer");

  const post = await Post.create({ author: req.user._id, content });
  await post.populate("author", "name");
  const json = post.toJSON();
  emit(req, "post:created", json);
  res.status(201).json(json);
});

export const addComment = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, "Post not found");
  const text = str(req.body.text);
  if (!text) throw new HttpError(400, "Comment cannot be empty");
  if (text.length > 1000) throw new HttpError(400, "Comment must be 1000 characters or fewer");

  const post = await Post.findById(req.params.id);
  if (!post) throw new HttpError(404, "Post not found");

  post.comments.push({ author: req.user._id, text });
  await post.save();
  const saved = post.comments[post.comments.length - 1];
  const comment = {
    _id: saved._id,
    text: saved.text,
    createdAt: saved.createdAt,
    author: { _id: req.user._id, name: req.user.name },
  };
  emit(req, "post:commented", { postId: post._id, comment });
  res.status(201).json(comment);
});

export const removePost = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, "Post not found");
  const post = await Post.findById(req.params.id);
  if (!post) throw new HttpError(404, "Post not found");
  if (String(post.author) !== String(req.user._id)) throw new HttpError(403, "You can only delete your own posts");
  await post.deleteOne();
  emit(req, "post:deleted", { id: post._id });
  res.status(204).end();
});
