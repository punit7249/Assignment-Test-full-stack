const validateResponse = (form, answers = {}) => {
  const errors = {};
  const normalized = {};

  form.fields.forEach((field) => {
    const value = answers[field.name];
    const empty =
      value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0);

    if (field.required && empty) {
      errors[field.name] = `${field.label} is required.`;
      return;
    }

    if (empty) {
      normalized[field.name] = field.multiple ? [] : "";
      return;
    }

    if (field.type === "number") {
      const numeric = Number(value);
      if (Number.isNaN(numeric)) {
        errors[field.name] = `${field.label} must be a valid number.`;
        return;
      }
      normalized[field.name] = numeric;
      return;
    }

    if (field.type === "select") {
      const allowed = new Set(field.options || []);
      const values = field.multiple ? (Array.isArray(value) ? value : [value]) : [value];
      const invalid = values.find((option) => !allowed.has(option));

      if (invalid) {
        errors[field.name] = `${invalid} is not a valid option for ${field.label}.`;
        return;
      }

      normalized[field.name] = field.multiple ? values : values[0];
      return;
    }

    normalized[field.name] = String(value).trim();
  });

  return { isValid: Object.keys(errors).length === 0, errors, normalized };
};

module.exports = validateResponse;
