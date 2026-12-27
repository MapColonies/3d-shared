import type { z } from 'zod';
import type { deleteFilesStageSchema } from '../../schemas/deletion/stage.schema';
import type { FinalizeIngestionStage } from '../ingestion/stage';

export type DeleteFilesStage = z.input<typeof deleteFilesStageSchema>;
export type FinalizeDeleteStage = Partial<Record<keyof FinalizeIngestionStage, never>>;
