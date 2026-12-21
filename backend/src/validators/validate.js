import ApiError from '../utils/ApiError.js';

export default function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = result.error.issues.map(({ path, message }) => ({
        path: path.join('.'),
        message,
      }));
      return next(new ApiError(400, 'Request validation failed', details));
    }

    req.validated = { ...req.validated, [source]: result.data };
    return next();
  };
}
