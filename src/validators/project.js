export function checkProject(body, { partial = false } = {}) {
  const problems = [];

  if (!partial || Object.hasOwn(body, "name")) {
    if (
      typeof body.name !== "string" ||
      body.name.trim().length < 2 ||
      body.name.trim().length > 50
    ) {
      problems.push({
        field: "name",
        message: "name must be 2 to 50 characters",
      });
    }
  }

  if (partial && Object.keys(body).length === 0) {
    problems.push({
      field: "body",
      message: "send at least one field to change",
    });
  }

  for (const field of Object.keys(body)) {
    if (field !== "name") {
      problems.push({
        field,
        message: `${field} is not allowed`,
      });
    }
  }

  return problems;
}
