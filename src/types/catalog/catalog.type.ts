import type { ILayer3DMetadata } from '../core/metadataV1.type';

export interface Record3D extends ILayer3DMetadata {
  links: string;
}

export type IFindRecordsPayload = Partial<ILayer3DMetadata>;
