import type { z } from 'zod';
import type { JOB_TYPES, STAGE_TYPES } from '../../constants/core';
import type { ingestionJobDataSchema, jobDataSchema, jobRecordMetadataSchema } from '../../schemas/core/job.schema';
import type { FinalizeIngestionStage, MetadataShapefileStage, SourceDest, UploadFilesTask } from '../ingestion/stage';
import type { DeleteFilesStage, FinalizeDeleteStage } from '../deletion/stage';

type Metadata = Record<string, unknown>;

interface JobDefinition<Data> {
  userMetadata: Metadata;
  data: Data;
}

interface StageDefinition<StageData, TaskData = EmptyData> {
  userMetadata: Metadata;
  data: StageData;
  task: { userMetadata: Metadata; data: TaskData };
}

export type JobData3D = z.input<typeof jobDataSchema>;
export type JobRecordMetadata = z.input<typeof jobRecordMetadataSchema>;
export type IngestionJobData = z.input<typeof ingestionJobDataSchema>;
export type EmptyData = Record<string, never>;

export interface Jobs3D {
  [JOB_TYPES.ingestion]: JobDefinition<IngestionJobData>;
  [JOB_TYPES.delete]: JobDefinition<JobData3D>;
}

export interface Stages3D {
  [STAGE_TYPES.validation]: StageDefinition<MetadataShapefileStage>;
  [STAGE_TYPES.extract3tz]: StageDefinition<SourceDest>;
  [STAGE_TYPES.createUploadTasks]: StageDefinition<SourceDest>;
  [STAGE_TYPES.uploadFiles]: StageDefinition<SourceDest, UploadFilesTask>;
  [STAGE_TYPES.deleteExtracted3tz]: StageDefinition<DeleteFilesStage>;
  [STAGE_TYPES.insertParts]: StageDefinition<MetadataShapefileStage>;
  [STAGE_TYPES.finalize]: StageDefinition<FinalizeIngestionStage | FinalizeDeleteStage>;
  [STAGE_TYPES.deleteFiles]: StageDefinition<DeleteFilesStage>;
  [STAGE_TYPES.deleteParts]: StageDefinition<EmptyData>;
}
