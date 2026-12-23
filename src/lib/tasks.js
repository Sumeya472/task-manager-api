import { HttpError } from "../errors.js";

const priorities = {
  low: 1,
  medium: 2,
  high: 3,
};

const validSorts = ["createdAt", "dueDate", "priority"];

export function withOverdue(task) {
  const today = new Date().toISOString().slice(0, 10);

  return {
    ...task,
    overdue: Boolean(
      task.dueDate && task.dueDate < today && task.status !== "done",
    ),
  };
}

export function listTasks(tasks, query) {
  const problems = [];

  const allowed = [
    "status",
    "priority",
    "tag",
    "overdue",
    "q",
    "sort",
    "page",
    "limit",
  ];

  for (const key of Object.keys(query)) {
    if (!allowed.includes(key)) {
      problems.push({
        field: key,
        message: `${key} is not a supported query parameter`,
      });
    }
  }

  if (query.status && !["open", "in_progress", "done"].includes(query.status)) {
    problems.push({
      field: "status",
      message: "status must be open, in_progress or done",
    });
  }

  if (query.priority && !["low", "medium", "high"].includes(query.priority)) {
    problems.push({
      field: "priority",
      message: "priority must be low, medium or high",
    });
  }

  if (query.overdue && !["true", "false"].includes(query.overdue)) {
    problems.push({
      field: "overdue",
      message: "overdue must be true or false",
    });
  }

  const sort = query.sort || "createdAt";

  const sortField = sort.startsWith("-") ? sort.slice(1) : sort;

  if (!validSorts.includes(sortField)) {
    problems.push({
      field: "sort",
      message:
        "sort must be createdAt, dueDate or priority, optionally prefixed with -",
    });
  }

  const page = query.page === undefined ? 1 : Number(query.page);

  const limit = query.limit === undefined ? 10 : Number(query.limit);

  if (!Number.isInteger(page) || page < 1) {
    problems.push({
      field: "page",
      message: "page must be a whole number of 1 or more",
    });
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    problems.push({
      field: "limit",
      message: "limit must be a whole number from 1 to 50",
    });
  }

  if (problems.length) {
    throw new HttpError(400, "Validation failed", problems);
  }

  let result = tasks.filter((task) => {
    if (query.status && task.status !== query.status) {
      return false;
    }

    if (query.priority && task.priority !== query.priority) {
      return false;
    }

    if (query.tag && !task.tags.includes(query.tag.toLowerCase())) {
      return false;
    }

    if (query.overdue && String(withOverdue(task).overdue) !== query.overdue) {
      return false;
    }

    if (query.q && !task.title.toLowerCase().includes(query.q.toLowerCase())) {
      return false;
    }

    return true;
  });

  const direction = sort.startsWith("-") ? -1 : 1;

  result = [...result].sort((a, b) => {
    let comparison = 0;

    if (sortField === "priority") {
      comparison = priorities[a.priority] - priorities[b.priority];
    } else if (sortField === "dueDate") {
      if (!a.dueDate && b.dueDate) return 1;
      if (a.dueDate && !b.dueDate) return -1;

      comparison = (a.dueDate || "").localeCompare(b.dueDate || "");
    } else {
      comparison = a.createdAt.localeCompare(b.createdAt);
    }

    return comparison === 0 ? a.id - b.id : comparison * direction;
  });

  const total = result.length;

  const data = result.slice((page - 1) * limit, page * limit).map(withOverdue);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
