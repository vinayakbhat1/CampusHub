import Product, { CATEGORIES, CONDITIONS } from "../models/Product.js";
import Message from "../models/Message.js";
import { saveImage, deleteImage } from "../utils/images.js";
import { HttpError, asyncHandler, escapeRegex, isId, str } from "../utils/http.js";

const SELLER_FIELDS = "name createdAt";
const notify = (req, id, type) => req.app.get("io")?.emit("product:changed", { id, type });

function parseFields(body, partial = false) {
  const out = {};
  const has = (k) => !partial || body[k] !== undefined;

  if (has("title")) {
    const v = str(body.title);
    if (v.length < 2 || v.length > 120) throw new HttpError(400, "Title must be 2–120 characters");
    out.title = v;
  }
  if (has("description")) {
    const v = str(body.description);
    if (v.length < 5 || v.length > 2000) throw new HttpError(400, "Description must be 5–2000 characters");
    out.description = v;
  }
  if (has("price")) {
    const raw = str(String(body.price ?? ""));
    const n = Number(raw);
    if (raw === "" || !Number.isFinite(n) || n < 0 || n > 10000000) throw new HttpError(400, "Enter a valid price");
    out.price = n;
  }
  if (has("category")) {
    const v = str(body.category);
    if (!CATEGORIES.includes(v)) throw new HttpError(400, "Choose a valid category");
    out.category = v;
  }
  if (has("condition")) {
    const v = str(body.condition);
    if (!CONDITIONS.includes(v)) throw new HttpError(400, "Choose a valid condition");
    out.condition = v;
  }
  if (body.age !== undefined) {
    const v = str(body.age);
    if (v.length > 40) throw new HttpError(400, "Product age must be 40 characters or fewer");
    out.age = v;
  }
  if (partial && body.isSold !== undefined) out.isSold = body.isSold === true || body.isSold === "true";
  return out;
}

async function findOwned(req) {
  if (!isId(req.params.id)) throw new HttpError(404, "Product not found");
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");
  if (String(product.seller) !== String(req.user._id)) throw new HttpError(403, "You can only change your own listings");
  return product;
}

export const listProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

  const filter = {};
  const category = str(req.query.category);
  if (CATEGORIES.includes(category)) filter.category = category;

  const status = str(req.query.status);
  if (status === "available") filter.isSold = false;
  else if (status === "sold") filter.isSold = true;

  const seller = str(req.query.seller);
  if (isId(seller)) filter.seller = seller;

  const search = str(req.query.search).slice(0, 60);
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("seller", SELLER_FIELDS).lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const getProduct = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, "Product not found");
  const product = await Product.findById(req.params.id).populate("seller", SELLER_FIELDS).lean();
  if (!product) throw new HttpError(404, "Product not found");
  res.json(product);
});

export const createProduct = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "Product image is required");
  const fields = parseFields(req.body);
  const image = await saveImage(req.file, req.user._id);

  let product;
  try {
    product = await Product.create({ ...fields, image, seller: req.user._id });
  } catch (err) {
    await deleteImage(image);
    throw err;
  }
  await product.populate("seller", SELLER_FIELDS);
  notify(req, product._id, "created");
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await findOwned(req);
  Object.assign(product, parseFields(req.body, true));

  let oldImage = null;
  if (req.file) {
    oldImage = product.image;
    product.image = await saveImage(req.file, req.user._id);
  }
  await product.save();
  if (oldImage) await deleteImage(oldImage);

  await product.populate("seller", SELLER_FIELDS);
  notify(req, product._id, "updated");
  res.json(product);
});

export const removeProduct = asyncHandler(async (req, res) => {
  const product = await findOwned(req);
  await Promise.all([deleteImage(product.image), Message.deleteMany({ product: product._id }), product.deleteOne()]);
  notify(req, product._id, "deleted");
  res.status(204).end();
});
