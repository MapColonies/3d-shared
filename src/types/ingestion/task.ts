import type { z } from 'zod';
import type {
  extract3tzTaskSchema,
  insertPartsTaskSchema,
  insertRecordTaskSchema,
  planUploadTaskSchema,
  jobRecordMetadataSchema,
  uploadFilesTaskSchema,
  validateShapefilesTaskSchema,
} from '../../schemas/ingestion/task.schema';

export type ValidateShapefilesTask = z.input<typeof validateShapefilesTaskSchema>;
export type Extract3tzTask = z.input<typeof extract3tzTaskSchema>;
export type PlanUploadTask = z.input<typeof planUploadTaskSchema>;
export type UploadFilesTask = z.input<typeof uploadFilesTaskSchema>;
export type InsertPartsTask = z.input<typeof insertPartsTaskSchema>;
export type JobRecordMetadata = z.input<typeof jobRecordMetadataSchema>;
export type InsertRecordTask = z.input<typeof insertRecordTaskSchema>;
