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
  return helpers.error('any.invalid');
};

export const noteIdSchema = Joi.object({
  noteId: Joi.string().custom(validateNoteId).required(),
});

export const createNoteSchema = Joi.object({
  title: Joi.string().min(1).required(),
  content: Joi.string().allow('').optional(),
  tag: Joi.string().valid(...TAGS).optional(),
});

export const updateNoteSchema = Joi.object({
  noteId: Joi.string().custom(validateNoteId).optional(),
  title: Joi.string().min(1).optional(),
  content: Joi.string().allow('').optional(),
  tag: Joi.string().valid(...TAGS).optional(),
}).min(1);

// The same schema also carries the path-parameter validation for noteId.
updateNoteSchema[Segments.PARAMS] = noteIdSchema;
