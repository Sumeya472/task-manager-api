export function notFound(req, res, next) {
  res.status(404).json({
    error: "Not found",
  });
}

export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Invalid JSON in request body",
    });
  }

  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({
      error: "Invalid JSON in request body",
    });
  }

  if (err.status) {
    const body = {
      error: err.message,
    };

    if (err.details) {
      body.details = err.details;
    }

    return res.status(err.status).json(body);
  }

  console.error(err);

  res.status(500).json({
    error: "Internal server error",
    requestId: req.id,
  });
}
