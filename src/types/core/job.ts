import type { z } from 'zod';
import type { JOB_TYPES, STAGE_TYPES } from '../../constants/core';
import type { emptyDataSchema, jobDataSchema } from '../../schemas/core/job.schema';
import type { Extract3tzStage, FinalizeIngestionStage, MetadataShapefileStage, UploadFilesTask, UploadStage } from '../ingestion/stage';
import type { DeleteFilesStage } from '../deletion/stage';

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
export type EmptyData = z.input<typeof emptyDataSchema>;

export interface Jobs3D {
  [JOB_TYPES.ingestion]: JobDefinition<JobData3D>;
  [JOB_TYPES.delete]: JobDefinition<JobData3D>;
}

export interface Stages3D {
  [STAGE_TYPES.validation]: StageDefinition<MetadataShapefileStage>;
  [STAGE_TYPES.extract3tz]: StageDefinition<Extract3tzStage>;
  [STAGE_TYPES.createUploadTasks]: StageDefinition<UploadStage>;
  [STAGE_TYPES.uploadFiles]: StageDefinition<UploadStage, UploadFilesTask>;
  [STAGE_TYPES.deleteExtracted3tz]: StageDefinition<DeleteFilesStage>;
  [STAGE_TYPES.insertParts]: StageDefinition<MetadataShapefileStage>;
  [STAGE_TYPES.finalize]: StageDefinition<FinalizeIngestionStage | EmptyData>;
  [STAGE_TYPES.deleteFiles]: StageDefinition<DeleteFilesStage>;
  [STAGE_TYPES.deleteParts]: StageDefinition<EmptyData>;
}
