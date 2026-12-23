import { Router } from "express";
import { db, save } from "../db.js";
import { HttpError } from "../errors.js";
import requireKey from "../middleware/requireKey.js";
import validate from "../middleware/validate.js";
import { checkTask } from "../validators/task.js";
import { listTasks, withOverdue } from "../lib/tasks.js";

const router = Router();

router.param("taskId", (req, res, next, id) => {
  req.task = db.tasks.find((task) => task.id === Number(id));

  if (!req.task) {
    throw new HttpError(404, "Task not found");
  }

  next();
});

router.get("/", (req, res) => {
  res.json(listTasks(db.tasks, req.query));
});

router.get("/:taskId", (req, res) => {
  res.json(withOverdue(req.task));
});

router.patch(
  "/:taskId",
  validate((body) => checkTask(body, { partial: true })),
  async (req, res) => {
    const { status } = req.body;

    const allowedMoves = {
      open: ["in_progress"],
      in_progress: ["open", "done"],
      done: ["in_progress"],
    };

    if (
      status &&
      status !== req.task.status &&
      !allowedMoves[req.task.status].includes(status)
    ) {
      throw new HttpError(
        409,
        `Cannot move a task from ${req.task.status} to ${status}`,
      );
    }

    for (const field of ["title", "priority", "dueDate", "tags"]) {
      if (Object.hasOwn(req.body, field)) {
        req.task[field] =
          field === "title" ? req.body[field].trim()
          : field === "tags" ?
            [...new Set(req.body[field].map((tag) => tag.trim().toLowerCase()))]
          : req.body[field];
      }
    }

    if (status && status !== req.task.status) {
      req.task.status = status;

      req.task.completedAt =
        status === "done" ? new Date().toISOString() : null;
    }

    req.task.updatedAt = new Date().toISOString();

    await save();

    res.json(withOverdue(req.task));
  },
);

router.delete("/:taskId", requireKey, async (req, res) => {
  db.tasks = db.tasks.filter((task) => task.id !== req.task.id);

  await save();

  res.status(204).end();
});

export default router;
