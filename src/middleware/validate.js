import { HttpError } from "../errors.js";

export default function validate(check) {
  return (req, res, next) => {
    const details = check(req.body ?? {});

    if (details.length) {
      throw new HttpError(400, "Validation failed", details);
    }

    next();
  };
}
