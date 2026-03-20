import { StatusCodes } from 'http-status-codes';

export function checkBody(schema, body, res, next) {
    const validation = schema.validate(body);
    if (validation.error) {
        const message = validation.error.details[0].message;
        console.error("[Validation Error]", message);
        res.status(StatusCodes.BAD_REQUEST).json({ error: message });
        return;
    }
    next();
}
