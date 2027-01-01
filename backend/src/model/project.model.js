import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain letters, numbers and hyphens"],
    },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 20000 },
    role: { type: String, trim: true, maxlength: 100 },
    date: { type: Date },
    coverImage: {
      type: String,
      trim: true,
      match: [/^(https?:\/\/|\/)/, "Cover image must be a URL or a path starting with /"],
    },
    link: {
      type: String,
      trim: true,
      match: [/^https?:\/\//, "Link must start with http:// or https://"],
    },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

projectSchema.pre("validate", function () {
  if (this.slug || !this.title) return;
  this.slug = this.title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
});

export default mongoose.model("Project", projectSchema);
