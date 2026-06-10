const crypto = require("crypto");

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

const createShareSlug = (title) => {
  const base = slugify(title) || "form";
  return `${base}-${crypto.randomBytes(3).toString("hex")}`;
};

module.exports = { createShareSlug };
