import Joi from 'joi';
import { Segments } from 'celebrate';
import { isValidObjectId } from 'mongoose';
import { TAGS } from '../constants/tags.js';

export const getAllNotesSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  perPage: Joi.number().integer().min(5).max(20).default(10),
  tag: Joi.string().valid(...TAGS),
  search: Joi.string().allow(''),
});

const validateNoteId = (value, helpers) => {
  if (value && isValidObjectId(value)) {
    return value;
  }
  return helpers.message('"noteId" must be a valid MongoDB ObjectId');
};

export const noteIdSchema = Joi.object({
  noteId: Joi.string().custom(validateNoteId).required(),
});

export const createNoteSchema = Joi.object({
  title: Joi.string().min(1).required(),
  content: Joi.string().allow('').optional(),
  tag: Joi.string().valid(...TAGS).optional(),
});

const updateNoteBodySchema = Joi.object({
  title: Joi.string().min(1).optional(),
  content: Joi.string().allow('').optional(),
  tag: Joi.string().valid(...TAGS).optional(),
}).min(1);

export const updateNoteSchema = Object.assign(updateNoteBodySchema, {
  [Segments.BODY]: updateNoteBodySchema,
  [Segments.PARAMS]: noteIdSchema,
});
