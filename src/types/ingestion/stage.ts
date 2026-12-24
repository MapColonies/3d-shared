import type { z } from 'zod';
import type {
  finalizeIngestionStageSchema,
  metadataShapefileStageSchema,
  sourceDestSchema,
  uploadFilesTaskSchema,
} from '../../schemas/ingestion/stage.schema';

export type MetadataShapefileStage = z.input<typeof metadataShapefileStageSchema>;
export type SourceDest = z.input<typeof sourceDestSchema>;
export type UploadFilesTask = z.input<typeof uploadFilesTaskSchema>;
export type FinalizeIngestionStage = z.input<typeof finalizeIngestionStageSchema>;
