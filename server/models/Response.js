const mongoose = require("mongoose");

const responseSchema = new mongoose.Schema(
  {
    form: { type: mongoose.Schema.Types.ObjectId, ref: "Form", required: true, index: true },
    answers: { type: Map, of: mongoose.Schema.Types.Mixed, required: true },
    submittedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Response", responseSchema);
