import Message from "../models/Message.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { HttpError, asyncHandler, conversationKey, isId, str } from "../utils/http.js";

export const unreadCount = asyncHandler(async (req, res) => {
  const count = await Message.countDocuments({ receiver: req.user._id, readAt: null });
  res.json({ count });
});

export const listConversations = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const convos = await Message.aggregate([
    { $match: { $or: [{ sender: me }, { receiver: me }] } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$conversation",
        last: { $first: "$$ROOT" },
        unread: { $sum: { $cond: [{ $and: [{ $eq: ["$receiver", me] }, { $eq: ["$readAt", null] }] }, 1, 0] } },
      },
    },
    { $sort: { "last.createdAt": -1 } },
    { $limit: 100 },
  ]);

  const otherOf = (m) => (String(m.sender) === String(me) ? m.receiver : m.sender);
  const [products, users] = await Promise.all([
    Product.find({ _id: { $in: convos.map((c) => c.last.product) } }).select("title image isSold").lean(),
    User.find({ _id: { $in: convos.map((c) => otherOf(c.last)) } }).select("name").lean(),
  ]);
  const productById = new Map(products.map((p) => [String(p._id), p]));
  const userById = new Map(users.map((u) => [String(u._id), u]));

  res.json(
    convos
      .map((c) => {
        const product = productById.get(String(c.last.product));
        const user = userById.get(String(otherOf(c.last)));
        if (!product || !user) return null;
        return {
          key: c._id,
          product,
          user,
          unread: c.unread,
          lastMessage: {
            text: c.last.text,
            createdAt: c.last.createdAt,
            mine: String(c.last.sender) === String(me),
          },
        };
      })
      .filter(Boolean)
  );
});

export const getThread = asyncHandler(async (req, res) => {
  const { productId, otherUserId } = req.params;
  if (!isId(productId) || !isId(otherUserId)) throw new HttpError(400, "Invalid id");

  const [product, other] = await Promise.all([
    Product.findById(productId).select("title image isSold price seller").lean(),
    User.findById(otherUserId).select("name").lean(),
  ]);
  if (!product || !other) throw new HttpError(404, "Conversation not found");

  // A conversation always involves the product's seller.
  const sellerId = String(product.seller);
  if (sellerId !== String(req.user._id) && sellerId !== String(other._id)) {
    throw new HttpError(404, "Conversation not found");
  }

  const key = conversationKey(productId, req.user._id, otherUserId);
  const [messages] = await Promise.all([
    Message.find({ conversation: key }).sort({ createdAt: 1 }).limit(300).lean(),
    Message.updateMany({ conversation: key, receiver: req.user._id, readAt: null }, { readAt: new Date() }),
  ]);
  res.json({ product, other, messages });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const productId = str(req.body.productId);
  const receiverId = str(req.body.receiverId);
  const text = str(req.body.text);

  if (!isId(productId) || !isId(receiverId)) throw new HttpError(400, "Invalid product or receiver");
  if (!text) throw new HttpError(400, "Message cannot be empty");
  if (text.length > 1000) throw new HttpError(400, "Message must be 1000 characters or fewer");
  if (receiverId === String(req.user._id)) throw new HttpError(400, "You cannot message yourself");

  const [product, receiver] = await Promise.all([
    Product.findById(productId).select("seller").lean(),
    User.exists({ _id: receiverId }),
  ]);
  if (!product || !receiver) throw new HttpError(404, "Product or user not found");

  const sellerId = String(product.seller);
  if (sellerId !== String(req.user._id) && sellerId !== receiverId) {
    throw new HttpError(403, "Messages must be between a buyer and the seller of this product");
  }

  const message = await Message.create({
    conversation: conversationKey(productId, req.user._id, receiverId),
    product: productId,
    sender: req.user._id,
    receiver: receiverId,
    text,
  });

  const json = message.toJSON();
  req.app.get("io")?.to(`user:${receiverId}`).to(`user:${req.user._id}`).emit("message:new", json);
  res.status(201).json(json);
});

export const markRead = asyncHandler(async (req, res) => {
  const productId = str(req.body.productId);
  const otherUserId = str(req.body.otherUserId);
  if (!isId(productId) || !isId(otherUserId)) throw new HttpError(400, "Invalid id");
  await Message.updateMany(
    { conversation: conversationKey(productId, req.user._id, otherUserId), receiver: req.user._id, readAt: null },
    { readAt: new Date() }
  );
  res.status(204).end();
});
