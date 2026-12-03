export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export const isId = (v) => typeof v === "string" && /^[a-f\d]{24}$/i.test(v);

// Always returns a trimmed string (non-strings become "") – blocks NoSQL operator injection.
export const str = (v) => (typeof v === "string" ? v.trim() : "");

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const conversationKey = (productId, a, b) =>
  `${productId}_${[String(a), String(b)].sort().join("_")}`;
