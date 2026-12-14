import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
} from '../controllers/notesController.js';
import {
  getAllNotesSchema,
  noteIdSchema,
  createNoteSchema,
  updateNoteSchema,
} from '../validations/notesValidation.js';

const router = Router();

router.get(
  '/notes',
  celebrate({ [Segments.QUERY]: getAllNotesSchema }),
  getAllNotes
);
router.get(
  '/notes/:noteId',
  celebrate({ [Segments.PARAMS]: noteIdSchema }),
  getNoteById
);
router.post(
  '/notes',
  celebrate({ [Segments.BODY]: createNoteSchema }),
  createNote
);
router.patch(
  '/notes/:noteId',
  celebrate({
    [Segments.BODY]: updateNoteSchema[Segments.BODY],
    [Segments.PARAMS]: noteIdSchema,
  }),
  updateNote
);
router.delete(
  '/notes/:noteId',
  celebrate({ [Segments.PARAMS]: noteIdSchema }),
  deleteNote
);

export default router;
