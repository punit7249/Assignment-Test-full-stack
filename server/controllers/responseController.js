const Form = require("../models/Form");
const Response = require("../models/Response");
const validateResponse = require("../utils/responseValidator");
const buildAnalytics = require("../utils/analytics");

const submitResponse = async (req, res) => {
  const form = await Form.findOne({ slug: req.params.slug });
  if (!form) {
    return res.status(404).json({ message: "Form not found." });
  }

  const validation = validateResponse(form, req.body.answers);
  if (!validation.isValid) {
    return res.status(400).json({
      message: "Response validation failed.",
      details: validation.errors,
    });
  }

  const response = await Response.create({
    form: form._id,
    answers: validation.normalized,
  });

  res.status(201).json(response);
};

const getResponses = async (req, res) => {
  const form = await Form.findOne({ slug: req.params.slug }).lean();
  if (!form) {
    return res.status(404).json({ message: "Form not found." });
  }

  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 6, 1), 50);
  const search = String(req.query.search || "").trim().toLowerCase();
  const exportType = String(req.query.export || "");

  const allResponses = await Response.find({ form: form._id }).sort({ submittedAt: -1 }).lean();
  const normalizedResponses = allResponses.map((response) => ({
    ...response,
    answers: response.answers || {},
  }));

  const filteredResponses = search
    ? normalizedResponses.filter((response) =>
        JSON.stringify(response.answers).toLowerCase().includes(search)
      )
    : normalizedResponses;

  if (exportType === "csv") {
    const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const headers = ["Submitted At", ...form.fields.map((field) => field.label)];
    const rows = filteredResponses.map((response) => [
      response.submittedAt,
      ...form.fields.map((field) => {
        const answer = response.answers[field.name];
        return Array.isArray(answer) ? answer.join(", ") : answer;
      }),
    ]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${form.slug}-responses.csv"`);
    return res.send(csv);
  }

  const total = filteredResponses.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const responses = filteredResponses.slice(start, start + limit);

  res.json({
    form,
    responses,
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
      hasPreviousPage: safePage > 1,
      hasNextPage: safePage < totalPages,
    },
  });
};

const getAnalytics = async (req, res) => {
  const form = await Form.findOne({ slug: req.params.slug });
  if (!form) {
    return res.status(404).json({ message: "Form not found." });
  }

  const responses = await Response.find({ form: form._id }).sort({ submittedAt: -1 });
  res.json({
    form,
    analytics: buildAnalytics(form, responses),
  });
};

module.exports = { submitResponse, getResponses, getAnalytics };
