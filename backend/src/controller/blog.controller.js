import mongoose from "mongoose";
import Blog from "../model/blogs.model.js";
import { removeUnusedUploads, uploadsIn } from "./upload.controller.js";

const editableFields = ["title", "slug", "excerpt", "body", "coverImage", "published", "publishedAt"];

const pickEditable = (body = {}) =>
  Object.fromEntries(
    editableFields
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]]),
  );

const imagesOf = (blog) => [blog.coverImage, ...uploadsIn(blog.body)];

export const getBlogs = async (req, res) => {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit) || 0, 0), 50);

  const blogs = await Blog.find({ published: true })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .select("title slug excerpt coverImage publishedAt");
  res.json(blogs);
};

export const getBlog = async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug, published: true })
    .select("-published -__v")
    .populate("author", "name -_id");
  if (!blog) return res.status(404).json({ message: "Article not found" });

  res.json(blog);
};

export const getAdminBlogs = async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 });
  res.json(blogs);
};

export const createBlog = async (req, res) => {
  const blog = await Blog.create({ ...pickEditable(req.body), author: req.user._id });
  res.status(201).json(blog);
};

export const updateBlog = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid article id" });
  }

  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ message: "Article not found" });

  const previousImages = imagesOf(blog);
  blog.set(pickEditable(req.body));
  await blog.save();

  const currentImages = imagesOf(blog);
  await removeUnusedUploads(previousImages.filter((url) => !currentImages.includes(url)));
  res.json(blog);
};

export const deleteBlog = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid article id" });
  }

  const blog = await Blog.findByIdAndDelete(req.params.id);
  if (!blog) return res.status(404).json({ message: "Article not found" });

  await removeUnusedUploads(imagesOf(blog));
  res.status(204).end();
};
