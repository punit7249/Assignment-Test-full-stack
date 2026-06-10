const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const { createForm, getFormBySlug, getForms } = require("../controllers/formController");
const { getAnalytics, getResponses, submitResponse } = require("../controllers/responseController");

const router = express.Router();

router.get("/", asyncHandler(getForms));
router.post("/", asyncHandler(createForm));
router.get("/:slug", asyncHandler(getFormBySlug));
router.post("/:slug/responses", asyncHandler(submitResponse));
router.get("/:slug/responses", asyncHandler(getResponses));
router.get("/:slug/analytics", asyncHandler(getAnalytics));

module.exports = router;
