const mongoose = require("mongoose");

const fieldSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["text", "number", "select"], required: true },
    required: { type: Boolean, default: true },
    options: [{ type: String, trim: true }],
    multiple: { type: Boolean, default: false },
    placeholder: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const formSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    slug: { type: String, required: true, unique: true, index: true },
    fields: {
      type: [fieldSchema],
      validate: [(fields) => fields.length > 0, "At least one field is required."],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Form", formSchema);
