import Joi from "joi";
import { checkBody } from "../../utils/common.util.js";

export function validateCardCreation(req, res, next) {
    const schema = Joi.object({
        content: Joi.string().required(),
        position: Joi.number().required(),
        list_id: Joi.number().required(),
        board_id: Joi.number().required(),
        color: Joi.string().optional(),
        description: Joi.string().allow("", null).optional(),
        tags: Joi.array().items(Joi.number()).optional(),
        is_done: Joi.boolean().optional()
    });
    checkBody(schema, req.body, res, next);
}

export function validateCardUpdate(req, res, next) {
    const schema = Joi.object({
        content: Joi.string().optional(),
        position: Joi.number().optional(),
        color: Joi.string().optional(),
        description: Joi.string().allow("", null).optional(),
        list_id: Joi.number().optional(),
        board_id: Joi.number().required(),
        tags: Joi.array().items(Joi.number()).optional(),
        is_done: Joi.boolean().optional()
    });
    checkBody(schema, req.body, res, next);
}