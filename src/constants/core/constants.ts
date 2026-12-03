/* eslint-disable @typescript-eslint/naming-convention */
import { ProductType } from '@map-colonies/types';
import { pickEnum } from '../../utils/typeUtils';

const Layer3DProductTypesFromTypes = pickEnum(ProductType, [
  'PHOTO_REALISTIC',
  'PHOTO_REALISTIC_BEST',
  'SEMANTIC',
  'SEMANTIC_MESH',
  'QUANTIZED_MESH_DTM_BEST',
  'QUANTIZED_MESH_DSM_BEST',
  'POINT_CLOUD',
] as const);

export const Layer3DProductTypes = {
  ...Layer3DProductTypesFromTypes,
  POINT_CLOUD_BEST: '3DPointCloudBest',
} as const;

export type Layer3DProductTypes = (typeof Layer3DProductTypes)[keyof typeof Layer3DProductTypes];

export const LAYER_3D_PRODUCT_TYPE_LIST = Object.values(Layer3DProductTypes) as Layer3DProductTypes[];
