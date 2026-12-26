import mongoose, { Schema } from "mongoose";

const blogSchema = mongoose.Schema(
  {
    title: { type: String },
    author: { type: Schema.Types.ObjectId, ref: "User" },
    image: { src: { type: String } },
    body: { type: String },
  },
  { timestamps: true },
);

const Blog = new mongoose.model("Blog", blogSchema);

export default Blog;
