import type { z } from 'zod';
import type { deleteFilesTaskSchema, recordIdTaskSchema } from '../../schemas/deletion/task.schema';

export type DeleteFilesTask = z.input<typeof deleteFilesTaskSchema>;
export type RecordIdTask = z.input<typeof recordIdTaskSchema>;
