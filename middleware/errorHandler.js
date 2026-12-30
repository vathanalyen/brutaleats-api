// TODO: write one error handler for the whole API.
// See Part 3 (Response format).
export const errorHandler = (err, req, res, next) => {
    // 1. MongoDB duplicate key error (e.g., unique phone one Driver)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || 'Value';
        const label = field.charAt(0).toUpperCase() + field.slice(1);
        return res.status(400).json({
            success: false,
            error: `${label} already exists`,
        });
    }

    // 2. Mongoose schema validation error
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            error: err.message,
        });
    }

    // 3. Invalid MongoDB ObjectID cast error
    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            error: 'Invalid id',
        });
    }

    // 4. Malformed JSON in request body
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            success: false,
            error: 'Invalid JSON body',
        });
    }

    // 5. Fallback for unexpected errors
    console.error(err);
    const status = err.status || err.statusCode || 500;
    res.status(status).json({
        success: false,
        error: err.message || 'Internal server error',
    });
};