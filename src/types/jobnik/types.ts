import type { z } from 'zod';
import type { JOB_TYPES, STAGE_TYPES } from '../../constants/jobnik';
import type { ingestionJobUserMetadataSchema, jobDataSchema, partsSummarySchema } from '../../schemas/jobnik/jobs.schema';
import type {
  deleteFilesTaskSchema,
  extract3tzTaskSchema,
  insertPartsTaskSchema,
  insertRecordTaskSchema,
  recordTaskSchema,
  deletePartsTaskSchema,
  planUploadTaskSchema,
  jobRecordMetadataSchema,
  uploadFilesTaskSchema,
  validateShapefilesTaskSchema,
} from '../../schemas/jobnik/tasks.schema';

type Metadata = Record<string, unknown>;

interface JobDefinition<Data, UserMetadata extends Metadata = Metadata> {
  userMetadata: UserMetadata;
  data: Data;
}

interface StageDefinition<TaskData> {
  userMetadata: Metadata;
  data: Metadata;
  task: { userMetadata: Metadata; data: TaskData };
}

export type JobData3D = z.input<typeof jobDataSchema>;
export type PartsSummary = z.infer<typeof partsSummarySchema>;
export type IngestionJobUserMetadata = z.infer<typeof ingestionJobUserMetadataSchema>;
export type ValidateShapefilesTask = z.input<typeof validateShapefilesTaskSchema>;
export type Extract3tzTask = z.input<typeof extract3tzTaskSchema>;
export type PlanUploadTask = z.input<typeof planUploadTaskSchema>;
export type UploadFilesTask = z.input<typeof uploadFilesTaskSchema>;
export type DeleteFilesTask = z.input<typeof deleteFilesTaskSchema>;
export type InsertPartsTask = z.input<typeof insertPartsTaskSchema>;
export type JobRecordMetadata = z.input<typeof jobRecordMetadataSchema>;
export type InsertRecordTask = z.input<typeof insertRecordTaskSchema>;
export type RecordTask = z.input<typeof recordTaskSchema>;
export type DeletePartsTask = z.input<typeof deletePartsTaskSchema>;

export interface Jobs3D {
  [JOB_TYPES.ingestion]: JobDefinition<JobData3D, IngestionJobUserMetadata>;
  [JOB_TYPES.delete]: JobDefinition<JobData3D>;
}

export interface Stages3D {
  [STAGE_TYPES.validation]: StageDefinition<ValidateShapefilesTask>;
  [STAGE_TYPES.extract3tz]: StageDefinition<Extract3tzTask>;
  [STAGE_TYPES.createUploadTasks]: StageDefinition<PlanUploadTask>;
  [STAGE_TYPES.uploadFiles]: StageDefinition<UploadFilesTask>;
  [STAGE_TYPES.deleteExtracted3tz]: StageDefinition<DeleteFilesTask>;
  [STAGE_TYPES.insertParts]: StageDefinition<InsertPartsTask>;
  [STAGE_TYPES.finalize]: StageDefinition<InsertRecordTask | RecordTask>;
  [STAGE_TYPES.deleteFiles]: StageDefinition<DeleteFilesTask>;
  [STAGE_TYPES.deleteParts]: StageDefinition<DeletePartsTask>;
}
