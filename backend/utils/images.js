import Image from "../models/Image.js";
import { HttpError } from "./http.js";

// Detect the real type from magic bytes instead of trusting the client's mimetype.
function sniff(b) {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

export async function saveImage(file, owner) {
  const contentType = sniff(file.buffer);
  if (!contentType) throw new HttpError(400, "Invalid image file");
  const img = await Image.create({ data: file.buffer, contentType, owner });
  return img._id;
}

export const deleteImage = (id) => (id ? Image.deleteOne({ _id: id }) : Promise.resolve());
