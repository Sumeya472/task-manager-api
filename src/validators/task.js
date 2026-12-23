const statuses = ["open", "in_progress", "done"];

const priorities = ["low", "medium", "high"];

function isRealDate(value) {
  if (value === null) return true;

  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function checkTask(body, { partial = false } = {}) {
  const problems = [];

  const allowed =
    partial ?
      ["title", "priority", "dueDate", "tags", "status"]
    : ["title", "priority", "dueDate", "tags"];

  if (!partial || Object.hasOwn(body, "title")) {
    if (
      typeof body.title !== "string" ||
      body.title.trim().length < 3 ||
      body.title.trim().length > 100
    ) {
      problems.push({
        field: "title",
        message: "title must be 3 to 100 characters",
      });
    }
  }

  if (Object.hasOwn(body, "priority") && !priorities.includes(body.priority)) {
    problems.push({
      field: "priority",
      message: "priority must be low, medium or high",
    });
  }

  if (Object.hasOwn(body, "dueDate") && !isRealDate(body.dueDate)) {
    problems.push({
      field: "dueDate",
      message: "dueDate must be a real date like 2026-12-31",
    });
  }

  if (Object.hasOwn(body, "tags")) {
    if (
      !Array.isArray(body.tags) ||
      body.tags.length > 5 ||
      body.tags.some(
        (tag) =>
          typeof tag !== "string" ||
          tag.trim().length < 1 ||
          tag.trim().length > 20,
      )
    ) {
      problems.push({
        field: "tags",
        message:
          "tags must be a list of up to 5 words, each 1 to 20 characters",
      });
    }
  }

  if (Object.hasOwn(body, "status") && !statuses.includes(body.status)) {
    problems.push({
      field: "status",
      message: "status must be open, in_progress or done",
    });
  }

  for (const field of Object.keys(body)) {
    if (!allowed.includes(field)) {
      problems.push({
        field,
        message: `${field} is not allowed`,
      });
    }
  }

  if (partial && Object.keys(body).length === 0) {
    problems.push({
      field: "body",
      message: "send at least one field to change",
    });
  }

  return problems;
}
