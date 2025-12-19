export const validate =
  (schema) =>
  (req, res, next) => {
    const data = { body: req.body, query: req.query, params: req.params };
    const r = schema.safeParse(data);
    if (!r.success) {
      return res.status(400).json({ error: r.error.flatten() });
    }
    Object.assign(req, r.data); // puts parsed {body,query,params} back on req
    next();
  };
