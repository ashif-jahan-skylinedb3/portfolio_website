import mongoose from "mongoose";

// A single document holding site-wide content the admin can change (for now, the hero portrait)
const siteSchema = new mongoose.Schema(
  {
    heroImage: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
      match: [/^(https:\/\/|\/uploads\/)/, "Hero image must be an https:// or /uploads/ URL"],
    },
  },
  { timestamps: true },
);

const Site = mongoose.model("Site", siteSchema);

export default Site;
