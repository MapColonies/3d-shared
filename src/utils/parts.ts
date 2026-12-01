const PARTS_LAYER_PREFIX = 'parts_';

export const toPartsLayerName = (modelId: string): string => `${PARTS_LAYER_PREFIX}${modelId}`;
