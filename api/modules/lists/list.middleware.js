import Joi from "joi";
import { checkBody } from "../../utils/common.util.js";

export function validateListCreation(req, res, next) {
  const createListSchema = Joi.object({
    title: Joi.string().required(),
    board_id: Joi.number().required(),
    position: Joi.number().optional()
  });
  checkBody(createListSchema, req.body, res, next);
}

export function validateListUpdate(req, res, next) {
  const updateListSchema = Joi.object({
    title: Joi.string(),
    position: Joi.number()
  });
  checkBody(updateListSchema, req.body, res, next);
}