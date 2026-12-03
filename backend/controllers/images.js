import Image from "../models/Image.js";
import { HttpError, asyncHandler, isId } from "../utils/http.js";

export const getImage = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, "Image not found");
  const img = await Image.findById(req.params.id).select("data contentType");
  if (!img) throw new HttpError(404, "Image not found");
  res.set({
    "Content-Type": img.contentType,
    "Cache-Control": "public, max-age=31536000, immutable",
  });
  res.send(img.data);
});
