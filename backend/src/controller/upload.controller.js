import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import Blog from "../model/blogs.model.js";
import Project from "../model/project.model.js";
import Site from "../model/site.model.js";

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

export const uploadsIn = (html = "") => html.match(/\/uploads\/[\w-]+\.webp/g) ?? [];

export const removeUnusedUploads = async (urls) => {
  for (const url of new Set(urls)) {
    if (!url?.startsWith("/uploads/")) continue;

    const pattern = url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const inUse =
      (await Project.exists({ coverImage: url })) ||
      (await Blog.exists({ $or: [{ coverImage: url }, { body: { $regex: pattern } }] })) ||
      (await Site.exists({ heroImage: url }));
    if (!inUse) await fs.rm(path.join(uploadDir, path.basename(url)), { force: true });
  }
};
