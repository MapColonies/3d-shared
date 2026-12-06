/* eslint-disable @typescript-eslint/naming-convention */
import { ProductType } from '@map-colonies/types';
import { pickEnum } from '../../utils/helpers.utils';

export const Layer3DProductTypes = pickEnum(ProductType, [
  'PHOTO_REALISTIC',
  'PHOTO_REALISTIC_BEST',
  'SEMANTIC',
  'SEMANTIC_MESH',
  'QUANTIZED_MESH_DTM_BEST',
  'QUANTIZED_MESH_DSM_BEST',
  'POINT_CLOUD',
] as const);

export type Layer3DProductTypes = (typeof Layer3DProductTypes)[keyof typeof Layer3DProductTypes];

export const LAYER_3D_PRODUCT_TYPE_LIST = Object.values(Layer3DProductTypes) as Layer3DProductTypes[];

export const JOB_TYPES = {
  ingestion: '3D-Ingestion',
  delete: '3D-Delete',
} as const;

export type JobType3D = (typeof JOB_TYPES)[keyof typeof JOB_TYPES];

export const STAGE_TYPES = {
  validation: 'validation',
  extract3tz: 'extract-3tz',
  createUploadTasks: 'create-upload-tasks',
  uploadFiles: 'upload-files',
  deleteExtracted3tz: 'delete-extracted-3tz',
  insertParts: 'insert-parts',
  finalize: 'finalize',
  deleteFiles: 'delete-files',
  deleteParts: 'delete-parts',
} as const;

export type StageType3D = (typeof STAGE_TYPES)[keyof typeof STAGE_TYPES];

export const STORAGE_PROVIDERS = {
  FS: 'FS',
  S3: 'S3',
} as const;

export type StorageProvider = (typeof STORAGE_PROVIDERS)[keyof typeof STORAGE_PROVIDERS];
