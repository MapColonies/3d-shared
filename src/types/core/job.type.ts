import type { z } from 'zod';
import type { JOB_TYPES, STAGE_TYPES } from '../../constants/core';
import type { jobDataSchema } from '../../schemas/core/job.schema';
import type {
  Extract3tzTask,
  InsertPartsTask,
  InsertRecordTask,
  PlanUploadTask,
  UploadFilesTask,
  ValidateShapefilesTask,
} from '../ingestion/task.type';
import type { DeleteFilesTask, ModelTask } from '../deletion/task.type';

type Metadata = Record<string, unknown>;

interface JobDefinition<Data> {
  userMetadata: Metadata;
  data: Data;
}

interface StageDefinition<TaskData> {
  userMetadata: Metadata;
  data: Metadata;
  task: { userMetadata: Metadata; data: TaskData };
}

export type JobData3D = z.input<typeof jobDataSchema>;

export interface Jobs3D {
  [JOB_TYPES.ingestion]: JobDefinition<JobData3D>;
  [JOB_TYPES.delete]: JobDefinition<JobData3D>;
}

export interface Stages3D {
  [STAGE_TYPES.validation]: StageDefinition<ValidateShapefilesTask>;
  [STAGE_TYPES.extract3tz]: StageDefinition<Extract3tzTask>;
  [STAGE_TYPES.createUploadTasks]: StageDefinition<PlanUploadTask>;
  [STAGE_TYPES.uploadFiles]: StageDefinition<UploadFilesTask>;
  [STAGE_TYPES.deleteExtracted3tz]: StageDefinition<DeleteFilesTask>;
  [STAGE_TYPES.insertParts]: StageDefinition<InsertPartsTask>;
  [STAGE_TYPES.finalize]: StageDefinition<InsertRecordTask | ModelTask>;
  [STAGE_TYPES.deleteFiles]: StageDefinition<DeleteFilesTask>;
  [STAGE_TYPES.deleteParts]: StageDefinition<ModelTask>;
}
