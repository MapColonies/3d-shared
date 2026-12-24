import type { z } from 'zod';
import type { deleteFilesStageSchema } from '../../schemas/deletion/stage.schema';

export type DeleteFilesStage = z.input<typeof deleteFilesStageSchema>;
