import express from "express";
import authRoutes from "./route/auth.route.js";
import blogRoutes from "./route/blog.route.js";
import projectRoutes from "./route/project.route.js";
import siteRoutes from "./route/site.route.js";
import uploadRoutes from "./route/upload.route.js";
import { uploadDir } from "./controller/upload.controller.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("server running");
});

app.use(
  "/uploads",
  express.static(uploadDir, {
    index: false,
    immutable: true,
    maxAge: "1y",
    setHeaders: (res) => res.set("X-Content-Type-Options", "nosniff"),
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api", projectRoutes);
app.use("/api", blogRoutes);
app.use("/api", siteRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((error) => error.message)
      .join(", ");
    return res.status(400).json({ message });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? "Value";
    return res.status(409).json({ message: `${field} already exists` });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  console.error(err);
  res.status(500).json({ message: "Server error" });
});

export default app;
