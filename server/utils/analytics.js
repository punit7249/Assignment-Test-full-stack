const buildAnalytics = (form, responses) => {
  const totalResponses = responses.length;

  const selectDistributions = form.fields
    .filter((field) => field.type === "select")
    .map((field) => {
      const counts = Object.fromEntries((field.options || []).map((option) => [option, 0]));

      responses.forEach((response) => {
        const answer = response.answers.get(field.name);
        const values = Array.isArray(answer) ? answer : answer ? [answer] : [];
        values.forEach((value) => {
          counts[value] = (counts[value] || 0) + 1;
        });
      });

      const distribution = Object.entries(counts).map(([option, count]) => ({ option, count }));
      const mostSelected = distribution.reduce(
        (top, item) => (item.count > top.count ? item : top),
        { option: "No selections", count: 0 }
      );

      return {
        fieldName: field.name,
        label: field.label,
        distribution,
        mostSelected,
      };
    });

  const numberAverages = form.fields
    .filter((field) => field.type === "number")
    .map((field) => {
      const values = responses
        .map((response) => Number(response.answers.get(field.name)))
        .filter((value) => !Number.isNaN(value));
      const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;

      return {
        fieldName: field.name,
        label: field.label,
        average: Number(average.toFixed(2)),
        count: values.length,
      };
    });

  return { totalResponses, selectDistributions, numberAverages };
};

module.exports = buildAnalytics;
