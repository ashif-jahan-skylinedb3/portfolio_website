import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

export const uploadDir = fileURLToPath(new URL("../../../uploads", import.meta.url));

const allowedFormats = ["jpeg", "png", "webp"];
const invalidImage = { message: "Upload a JPEG, PNG or WebP image" };

export const uploadImage = async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    return res.status(400).json(invalidImage);
  }

  let output;
  try {
    const image = sharp(req.body, { limitInputPixels: 40_000_000 });
    const { format } = await image.metadata();
    if (!allowedFormats.includes(format)) return res.status(400).json(invalidImage);

    output = await image
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return res.status(400).json(invalidImage);
  }

  const name = `${randomUUID()}.webp`;
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, name), output);

  res.status(201).json({ url: `/uploads/${name}` });
};

export const removeUpload = async (url) => {
  if (!url?.startsWith("/uploads/")) return;
  await fs.rm(path.join(uploadDir, path.basename(url)), { force: true });
};
