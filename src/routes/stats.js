import { Router } from "express";
import { db } from "../db.js";
import { withOverdue } from "../lib/tasks.js";

const router = Router();

router.get("/", (req, res) => {
  const byStatus = {
    open: 0,
    in_progress: 0,
    done: 0,
  };

  const byPriority = {
    low: 0,
    medium: 0,
    high: 0,
  };

  db.tasks.forEach((task) => {
    byStatus[task.status]++;
    byPriority[task.priority]++;
  });

  const done = byStatus.done;

  const overdue = db.tasks.filter((task) => withOverdue(task).overdue).length;

  res.json({
    projects: db.projects.length,
    tasks: db.tasks.length,
    byStatus,
    byPriority,
    overdue,
    completionRate:
      db.tasks.length ? Number((done / db.tasks.length).toFixed(2)) : 0,
  });
});

export default router;
