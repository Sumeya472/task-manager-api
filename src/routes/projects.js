import { Router } from "express";
import { db, save } from "../db.js";
import { HttpError } from "../errors.js";
import validate from "../middleware/validate.js";
import { checkProject } from "../validators/project.js";
import projectTasks from "./projectTasks.js";
import requireKey from "../middleware/requireKey.js";

const router = Router();

router.param("projectId", (req, res, next, id) => {
  req.project = db.projects.find((project) => project.id === Number(id));

  if (!req.project) {
    throw new HttpError(404, "Project not found");
  }

  next();
});

router.get("/", (req, res) => {
  res.json(db.projects);
});

router.post("/", validate(checkProject), async (req, res) => {
  const name = req.body.name.trim();

  if (
    db.projects.some(
      (project) => project.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    throw new HttpError(409, "A project with this name already exists");
  }

  const project = {
    id: db.nextProjectId++,
    name,
    createdAt: new Date().toISOString(),
  };

  db.projects.push(project);

  await save();

  res.location(`/projects/${project.id}`).status(201).json(project);
});

router.get("/:projectId", (req, res) => {
  const taskCounts = {
    open: 0,
    in_progress: 0,
    done: 0,
  };

  db.tasks
    .filter((task) => task.projectId === req.project.id)
    .forEach((task) => taskCounts[task.status]++);

  res.json({
    ...req.project,
    taskCounts,
  });
});

router.patch(
  "/:projectId",
  validate((body) => checkProject(body, { partial: true })),
  async (req, res) => {
    const name = req.body.name.trim();

    if (
      db.projects.some(
        (project) =>
          project.id !== req.project.id &&
          project.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      throw new HttpError(409, "A project with this name already exists");
    }

    req.project.name = name;

    await save();

    res.json(req.project);
  },
);

router.delete("/:projectId", requireKey, async (req, res) => {
  const tasks = db.tasks.filter((task) => task.projectId === req.project.id);

  if (tasks.length && req.query.force !== "true") {
    throw new HttpError(
      409,
      `Project still has ${tasks.length} tasks. Add ?force=true to delete them too.`,
    );
  }

  db.projects = db.projects.filter((project) => project.id !== req.project.id);

  db.tasks = db.tasks.filter((task) => task.projectId !== req.project.id);

  await save();

  res.status(204).end();
});

router.use("/:projectId/tasks", projectTasks);

export default router;
