import { describe, expect, it } from 'vitest';
import { jobRecordMetadataFields, payloadFields, productShapefileFields } from '../../src/schemas/ingestion/metadata.schema';

describe('metadata field groups', () => {
  const sourceGroups = [payloadFields, productShapefileFields];
  const sourceKeys = sourceGroups.flatMap((group) => Object.keys(group));

  it('should take every job record field from exactly one source group', () => {
    expect([...sourceKeys].sort()).toEqual(Object.keys(jobRecordMetadataFields).sort());
    expect(new Set(sourceKeys).size).toBe(sourceKeys.length);
  });
});
