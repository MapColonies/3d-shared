import type { z } from 'zod';
import type {
  extract3tzStageSchema,
  finalizeIngestionStageSchema,
  jobRecordMetadataSchema,
  metadataShapefileStageSchema,
  uploadFilesTaskSchema,
  uploadStageSchema,
} from '../../schemas/ingestion/stage.schema';

export type MetadataShapefileStage = z.input<typeof metadataShapefileStageSchema>;
export type Extract3tzStage = z.input<typeof extract3tzStageSchema>;
export type UploadStage = z.input<typeof uploadStageSchema>;
export type UploadFilesTask = z.input<typeof uploadFilesTaskSchema>;
export type JobRecordMetadata = z.input<typeof jobRecordMetadataSchema>;
export type FinalizeIngestionStage = z.input<typeof finalizeIngestionStageSchema>;
