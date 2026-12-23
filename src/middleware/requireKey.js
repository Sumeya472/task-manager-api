import { HttpError } from "../errors.js";

export default function requireKey(req, res, next) {
  if (req.get("x-api-key") !== process.env.API_KEY) {
    throw new HttpError(401, "Unauthorized");
  }

  next();
}
