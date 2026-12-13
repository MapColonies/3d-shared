export const INGESTION_VALIDATIONS = {
  productId: {
    pattern: '^[A-Za-z]{1}[A-Za-z0-9_]{0,36}$',
  },
  productName: {
    maxLength: 120,
  },
  classification: {
    pattern: '^[0-9]$|^[1-9][0-9]$|^(100)$',
  },
  productionSystemVersion: {
    maxLength: 20,
  },
  tilesVersion: {
    pattern: '^[1-9][0-9]*(\\.[0-9]+)+$',
  },
  resolutionMeter: {
    min: 0.01,
    max: 8000,
  },
  accuracy: {
    min: 0,
    max: 999,
  },
  sensors: {
    minItems: 1,
  },
  region: {
    minItems: 1,
  },
  cities: {
    minItems: 1,
  },
} as const;

export const VALIDATION_MESSAGES = {
  mandatory: 'is mandatory',
  text: 'must be text',
  number: 'must be a number',
  integer: 'must be a non-negative integer',
  date: 'must be a valid date',
  list: 'must contain at least one value',
  productId: 'must start with a letter and contain only letters, numbers and underscores',
  srsId: 'must be a valid EPSG code',
  classification: 'must be a number between 0 and 100',
  tilesVersion: 'must be a 3D Tiles version of 1.0 or above',
} as const;

export const PRODUCT_SHAPEFILE_COLUMNS = {
  footprint: { column: 'geometry', cell: 'geometry' },
  productId: { column: 'prodID', cell: 'text' },
  productName: { column: 'prodName', cell: 'text' },
  srsId: { column: 'srsId', cell: 'text' },
  srsName: { column: 'srsName', cell: 'text' },
  producerName: { column: 'producer', cell: 'text' },
  productionSystem: { column: 'prodSys', cell: 'text' },
  productionSystemVersion: { column: 'prodVer', cell: 'text' },
  tilesVersion: { column: 'tilesVer', cell: 'text' },
  productionTimeUTC: { column: 'prodDate', cell: 'date' },
  imagingTimeBeginUTC: { column: 'dateStart', cell: 'date' },
  imagingTimeEndUTC: { column: 'dateEnd', cell: 'date' },
  minResolutionMeter: { column: 'minResM', cell: 'number' },
  maxResolutionMeter: { column: 'maxResM', cell: 'number' },
  maxAbsoluteAccuracyCEP90: { column: 'absCep90', cell: 'number' },
  maxAbsoluteAccuracyLEP90: { column: 'absLep90', cell: 'number' },
  maxAbsoluteAccuracySEP90: { column: 'absSep90', cell: 'number' },
  maxRelativeAccuracyCEP90: { column: 'relCep90', cell: 'number' },
  maxRelativeAccuracyLEP90: { column: 'relLep90', cell: 'number' },
  maxRelativeAccuracySEP90: { column: 'relSep90', cell: 'number' },
  sensors: { column: 'sensors', cell: 'list' },
} as const;

export const SHAPE_METADATA_COLUMNS = {
  partId: { column: 'id', cell: 'number' },
  productId: { column: 'prodID', cell: 'text' },
  productName: { column: 'prodName', cell: 'text' },
  producerName: { column: 'producer', cell: 'text' },
  productionTimeUTC: { column: 'prodDate', cell: 'date' },
  imagingTimeBeginUTC: { column: 'dateStart', cell: 'date' },
  imagingTimeEndUTC: { column: 'dateEnd', cell: 'date' },
  minResolutionMeter: { column: 'minResM', cell: 'number' },
  maxResolutionMeter: { column: 'maxResM', cell: 'number' },
  maxAbsoluteAccuracyCEP90: { column: 'absCep90', cell: 'number' },
  maxAbsoluteAccuracyLEP90: { column: 'absLep90', cell: 'number' },
  maxAbsoluteAccuracySEP90: { column: 'absSep90', cell: 'number' },
  maxRelativeAccuracyCEP90: { column: 'relCep90', cell: 'number' },
  maxRelativeAccuracyLEP90: { column: 'relLep90', cell: 'number' },
  maxRelativeAccuracySEP90: { column: 'relSep90', cell: 'number' },
  sensors: { column: 'sensors', cell: 'list' },
  countries: { column: 'countries', cell: 'list' },
  cities: { column: 'cities', cell: 'list' },
  inliersAmt: { column: 'inliersAmt', cell: 'number' },
  accAlg: { column: 'accAlg', cell: 'text' },
  mean: { column: 'mean', cell: 'number' },
  std: { column: 'std', cell: 'number' },
  footprint: { column: 'geometry', cell: 'geometry' },
} as const;

export const SHAPE_METADATA_LIST_SEPARATOR = ',';
