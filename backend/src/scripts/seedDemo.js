// Development only: fills the database with clearly marked sample content.
// Everything it creates has a slug starting with "sample-"; run with --remove to delete it all.
import "dotenv/config";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import sharp from "sharp";
import connectDB from "../db/db.js";
import { removeUnusedUploads, uploadDir, uploadsIn } from "../controller/upload.controller.js";
import Blog from "../model/blogs.model.js";
import Project from "../model/project.model.js";
import User from "../model/user.model.js";

const removeOnly = process.argv.includes("--remove");
const sampleFilter = { slug: /^sample-/ };

const sampleImage = async (accent) => {
  const rings = [140, 220, 300, 380, 460]
    .map((r) => `<circle cx="1180" cy="420" r="${r}" />`)
    .join("");
  // Light tones to match the editorial theme; the accent gives each image its own tint
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000">
    <defs>
      <linearGradient id="tint" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${accent}" stop-opacity="0" /><stop offset="1" stop-color="${accent}" stop-opacity="0.35" />
      </linearGradient>
      <radialGradient id="glow" cx="0.74" cy="0.42" r="0.5">
        <stop offset="0" stop-color="#b08d57" stop-opacity="0.3" /><stop offset="1" stop-color="#b08d57" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="1600" height="1000" fill="#ebe4d8" />
    <rect width="1600" height="1000" fill="url(#tint)" />
    <rect width="1600" height="1000" fill="url(#glow)" />
    <g fill="none" stroke="#1f4a4f" stroke-opacity="0.18">${rings}</g>
    <text x="96" y="900" font-family="Georgia, serif" font-size="44" letter-spacing="8" fill="#1f4a4f" fill-opacity="0.6">SAMPLE IMAGE</text>
  </svg>`;

  const name = `${randomUUID()}.webp`;
  await fs.mkdir(uploadDir, { recursive: true });
  await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(path.join(uploadDir, name));
  return `/uploads/${name}`;
};

const removeSamples = async () => {
  const [projects, blogs] = await Promise.all([Project.find(sampleFilter), Blog.find(sampleFilter)]);
  await Promise.all([Project.deleteMany(sampleFilter), Blog.deleteMany(sampleFilter)]);
  await removeUnusedUploads([
    ...projects.map((project) => project.coverImage),
    ...blogs.flatMap((blog) => [blog.coverImage, ...uploadsIn(blog.body)]),
  ]);
  return projects.length + blogs.length;
};

const paragraph =
  "Sample content for layout review. Replace this text with client-approved copy before launch. " +
  "It exists only to show how longer passages, spacing and typography read on the page.";

const sampleProjects = async () => [
  {
    title: "Enterprise Data Platform Rollout",
    slug: "sample-enterprise-data-platform",
    summary: "Sample project. A short summary shown on the project card, one or two sentences long.",
    description: `${paragraph}\n\n${paragraph}\n\nA closing paragraph for the sample project.`,
    role: "Sample role",
    date: new Date("2025-09-01"),
    coverImage: await sampleImage("#30454a"),
    link: "https://example.com",
    featured: true,
    published: true,
    order: 1,
  },
  {
    title: "Regional Growth Strategy",
    slug: "sample-regional-growth-strategy",
    summary: "Sample project. Demonstrates a featured card with a cover image and a longer summary line.",
    description: `${paragraph}\n\n${paragraph}`,
    role: "Sample role",
    date: new Date("2024-11-01"),
    coverImage: await sampleImage("#2b3a4f"),
    featured: true,
    published: true,
    order: 2,
  },
  {
    title: "Leadership Development Programme",
    slug: "sample-leadership-development",
    summary: "Sample project without a cover image, to show the monogram fallback.",
    description: paragraph,
    role: "Sample role",
    date: new Date("2024-03-01"),
    featured: true,
    published: true,
    order: 3,
  },
  {
    title: "Customer Experience Redesign",
    slug: "sample-customer-experience",
    summary: "Sample project that is published but not featured, so it appears only on the projects page.",
    description: paragraph,
    date: new Date("2023-06-01"),
    coverImage: await sampleImage("#4a3a30"),
    published: true,
    order: 4,
  },
  {
    title: "Partnerships Initiative (draft)",
    slug: "sample-partnerships-draft",
    summary: "Sample draft. Visible in the admin panel only, never on the public site.",
    description: paragraph,
    order: 5,
  },
];

const articleBody = async (accent) => `
  <p>${paragraph}</p>
  <h2>A sample section heading</h2>
  <p>${paragraph} This sentence includes <strong>bold text</strong>, <em>italic text</em> and
  <a href="https://example.com">a sample link</a>.</p>
  <ul><li><p>First sample point</p></li><li><p>Second sample point</p></li><li><p>Third sample point</p></li></ul>
  <blockquote><p>A sample pull quote, to show how quotations are styled within an article.</p></blockquote>
  <img src="${await sampleImage(accent)}" alt="Sample illustration">
  <h3>A sample subheading</h3>
  <p>${paragraph}</p>`;

const sampleArticles = async () => [
  {
    title: "Leading Through Change",
    slug: "sample-leading-through-change",
    excerpt: "Sample article. The excerpt appears in article lists and as the page's search description.",
    body: await articleBody("#30454a"),
    coverImage: await sampleImage("#2f4a3f"),
    published: true,
    publishedAt: new Date("2026-12-15"),
  },
  {
    title: "Technology as a Business Partner",
    slug: "sample-technology-business-partner",
    excerpt: "Sample article without a cover image, to show the list layout without a thumbnail.",
    body: await articleBody("#2b3a4f"),
    published: true,
    publishedAt: new Date("2026-10-02"),
  },
  {
    title: "Building Teams That Last",
    slug: "sample-building-teams",
    excerpt: "Sample article with an older publication date, as an imported LinkedIn post would have.",
    body: await articleBody("#4a3a30"),
    coverImage: await sampleImage("#3a3f2f"),
    published: true,
    publishedAt: new Date("2025-04-20"),
  },
  {
    title: "Notes on Long-Term Thinking (draft)",
    slug: "sample-long-term-thinking-draft",
    excerpt: "Sample draft article. Visible in the admin panel only.",
    body: `<p>${paragraph}</p>`,
  },
];

try {
  await connectDB();
  console.log(`removed ${await removeSamples()} existing sample documents`);

  if (!removeOnly) {
    const admin = await User.findOne();
    if (!admin) throw new Error("create the administrator first: npm run seed:admin");

    const projects = await Project.create(await sampleProjects());
    const articles = await Blog.create(
      (await sampleArticles()).map((article) => ({ ...article, author: admin._id })),
    );
    console.log(`created ${projects.length} sample projects and ${articles.length} sample articles`);
  }
} catch (error) {
  console.error(`demo seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
