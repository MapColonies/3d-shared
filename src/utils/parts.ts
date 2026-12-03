const PARTS_LAYER_PREFIX = 'parts_';
const VERSION_SEPARATOR = '_v';

export const toPartsLayerName = (productId: string, productVersion: number): string =>
  `${PARTS_LAYER_PREFIX}${productId}${VERSION_SEPARATOR}${productVersion}`;
