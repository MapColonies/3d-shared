import type { z } from 'zod';
import type { deleteFilesTaskSchema, modelTaskSchema } from '../../schemas/core/task.schema';

export type DeleteFilesTask = z.input<typeof deleteFilesTaskSchema>;
export type ModelTask = z.input<typeof modelTaskSchema>;
