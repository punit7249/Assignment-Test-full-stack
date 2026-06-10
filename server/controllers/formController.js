const { z } = require("zod");
const Form = require("../models/Form");
const Response = require("../models/Response");
const { createShareSlug } = require("../utils/slug");

const fieldSchema = z
  .object({
    label: z.string().trim().min(2),
    name: z.string().trim().min(1).regex(/^[a-zA-Z][a-zA-Z0-9_]*$/),
    type: z.enum(["text", "number", "select"]),
    required: z.boolean().default(true),
    options: z.array(z.string().trim().min(1)).default([]),
    multiple: z.boolean().default(false),
    placeholder: z.string().trim().optional().default(""),
  })
  .superRefine((field, ctx) => {
    if (field.type === "select" && field.options.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "Select fields need at least two options.",
      });
    }
  });

const formSchema = z.object({
  title: z.string().trim().min(3),
  description: z.string().trim().optional().default(""),
  fields: z.array(fieldSchema).min(1),
});

const getForms = async (req, res) => {
  const forms = await Form.find().sort({ createdAt: -1 }).lean();

  const counts = await Response.aggregate([
    {
      $group: {
        _id: "$form",
        total: { $sum: 1 },
        latestSubmittedAt: { $max: "$submittedAt" },
      },
    },
  ]);
  const responseMetaMap = new Map(counts.map((item) => [String(item._id), item]));

  res.json(
    forms.map((form) => {
      const responseMeta = responseMetaMap.get(String(form._id));
      return {
        ...form,
        responseCount: responseMeta?.total || 0,
        latestSubmittedAt: responseMeta?.latestSubmittedAt || null,
      };
    })
  );
};

const getFormBySlug = async (req, res) => {
  const form = await Form.findOne({ slug: req.params.slug }).lean();
  if (!form) {
    return res.status(404).json({ message: "Form not found." });
  }

  res.json(form);
};

const createForm = async (req, res) => {
  const parsed = formSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Form schema is invalid.",
      details: parsed.error.flatten(),
    });
  }

  const fieldNames = parsed.data.fields.map((field) => field.name);
  if (new Set(fieldNames).size !== fieldNames.length) {
    return res.status(400).json({ message: "Field names must be unique." });
  }

  const form = await Form.create({
    ...parsed.data,
    slug: createShareSlug(parsed.data.title),
  });

  res.status(201).json(form);
};

module.exports = { getForms, getFormBySlug, createForm };
