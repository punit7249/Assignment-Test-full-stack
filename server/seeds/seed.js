require("dotenv").config();

const connectDb = require("../config/db");
const Form = require("../models/Form");
const Response = require("../models/Response");
const seedForms = require("./seedData");

const seed = async () => {
  await connectDb();
  await Response.deleteMany({});
  await Form.deleteMany({});

  for (const formData of seedForms) {
    const { responses, ...formFields } = formData;
    const form = await Form.create(formFields);
    await Response.insertMany(
      responses.map((answers, index) => ({
        form: form._id,
        answers,
        submittedAt: new Date(Date.now() - index * 1000 * 60 * 60 * 8),
      }))
    );
  }

  console.log("Seeded forms and responses.");
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
