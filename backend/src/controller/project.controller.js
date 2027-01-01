import mongoose from "mongoose";
import Project from "../model/project.model.js";
import { removeUpload } from "./upload.controller.js";

const editableFields = [
  "title",
  "slug",
  "summary",
  "description",
  "role",
  "date",
  "coverImage",
  "link",
  "featured",
  "published",
  "order",
];

const pickEditable = (body = {}) =>
  Object.fromEntries(
    editableFields
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]]),
  );

const sortOrder = { order: 1, date: -1, createdAt: -1 };

const removeUnusedCover = async (url) => {
  if (url && !(await Project.exists({ coverImage: url }))) await removeUpload(url);
};

export const getProjects = async (req, res) => {
  const filter = { published: true };
  if (req.query.featured === "true") filter.featured = true;

  const projects = await Project.find(filter)
    .sort(sortOrder)
    .select("title slug summary role date coverImage");
  res.json(projects);
};

export const getProject = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    published: true,
  }).select("-published -featured -order -__v");
  if (!project) return res.status(404).json({ message: "Project not found" });

  res.json(project);
};

export const getAdminProjects = async (req, res) => {
  const projects = await Project.find().sort(sortOrder);
  res.json(projects);
};

export const createProject = async (req, res) => {
  const project = await Project.create(pickEditable(req.body));
  res.status(201).json(project);
};

export const updateProject = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project id" });
  }

  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });

  const previousCover = project.coverImage;
  project.set(pickEditable(req.body));
  await project.save();

  if (previousCover !== project.coverImage) await removeUnusedCover(previousCover);
  res.json(project);
};

export const deleteProject = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project id" });
  }

  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });

  await removeUnusedCover(project.coverImage);
  res.status(204).end();
};
