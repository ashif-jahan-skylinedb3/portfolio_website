import Site from "../model/site.model.js";
import { removeUnusedUploads } from "./upload.controller.js";

const editableFields = ["heroImage"];

const pickEditable = (body = {}) =>
  Object.fromEntries(
    editableFields
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]]),
  );

const publicSite = (site) => ({ heroImage: site?.heroImage ?? "" });

export const getSite = async (req, res) => {
  const site = await Site.findOne().select("heroImage").lean();
  res.json(publicSite(site));
};

export const updateSite = async (req, res) => {
  const site = (await Site.findOne()) ?? new Site();
  const previousImage = site.heroImage;

  site.set(pickEditable(req.body));
  await site.save();

  if (previousImage !== site.heroImage) await removeUnusedUploads([previousImage]);
  res.json(publicSite(site));
};
