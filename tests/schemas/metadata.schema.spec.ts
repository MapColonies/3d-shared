import { describe, expect, it } from 'vitest';
import {
  jobRecordMetadataFields,
  payloadFields,
  productShapefileFields,
  tilesetFields,
  tilesVersionSchema,
} from '../../src/schemas/ingestion/metadata.schema';

describe('metadata field groups', () => {
  const sourceGroups = [payloadFields, productShapefileFields, tilesetFields];
  const sourceKeys = sourceGroups.flatMap((group) => Object.keys(group));

  it('should take every job record field from exactly one source group', () => {
    expect([...sourceKeys].sort()).toEqual(Object.keys(jobRecordMetadataFields).sort());
    expect(new Set(sourceKeys).size).toBe(sourceKeys.length);
  });
});

describe('tilesVersionSchema', () => {
  it.each(['1.0', '1.1', '1.2', '1.0.0', '2.0', '10.3'])('should accept %s', (version) => {
    expect(tilesVersionSchema.parse(version)).toBe(version);
  });

  it('should trim the version', () => {
    expect(tilesVersionSchema.parse(' 1.1 ')).toBe('1.1');
  });

  it.each(['0.0', '0.9.1', '1', '01.0', '', 'latest', '1.x'])('should reject %s', (version) => {
    const result = tilesVersionSchema.safeParse(version);

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('must be a 3D Tiles version of 1.0 or above');
  });
});
