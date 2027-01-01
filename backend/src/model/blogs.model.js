import mongoose from "mongoose";
import sanitizeHtml from "sanitize-html";

const sanitizeOptions = {
  allowedTags: [
    "p", "h2", "h3", "strong", "em", "u", "s", "a", "ul", "ol", "li",
    "blockquote", "code", "pre", "hr", "br", "img",
  ],
  allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  exclusiveFilter: (frame) =>
    frame.tag === "img" && !/^(https:\/\/|\/uploads\/)/.test(frame.attribs.src ?? ""),
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer" },
    }),
  },
};

const blogSchema = new mongoose.Schema(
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
    excerpt: { type: String, required: true, trim: true, maxlength: 300 },
    body: {
      type: String,
      default: "",
      maxlength: 200000,
      set: (value) => sanitizeHtml(String(value ?? ""), sanitizeOptions),
    },
    coverImage: {
      type: String,
      trim: true,
      match: [/^(https:\/\/|\/uploads\/)/, "Cover image must be an https URL or an uploaded image"],
    },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date },
  },
  { timestamps: true },
);

blogSchema.pre("validate", function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  if (this.published && !this.publishedAt) this.publishedAt = new Date();
});

export default mongoose.model("Blog", blogSchema);
