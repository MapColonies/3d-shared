import { describe, it, expect } from 'vitest';
import type { ZodTypeAny } from 'zod';
import { catalogRecordResponseSchema } from '../../src/schemas/catalog';
import { catalogRecordResponseFields } from '../../src/schemas/fields';

const exampleOf = (schema: ZodTypeAny): unknown => (schema._def as { openapi?: { metadata?: { example?: unknown } } }).openapi?.metadata?.example;

const fields = Object.entries(catalogRecordResponseFields) as [string, ZodTypeAny][];
const fieldSchema = (schema: ZodTypeAny): ZodTypeAny =>
  exampleOf(schema) === undefined && 'unwrap' in schema ? (schema as unknown as { unwrap: () => ZodTypeAny }).unwrap() : schema;

describe('catalog record openapi examples', () => {
  it.each(fields)('should have an example for %s', (_field, schema) => {
    expect(exampleOf(fieldSchema(schema))).toBeDefined();
  });

  it.each(fields)('should accept the %s example in its own schema', (_field, schema) => {
    expect(fieldSchema(schema).safeParse(exampleOf(fieldSchema(schema))).success).toBe(true);
  });

  it('should build a valid catalog record from the examples', () => {
    const record = Object.fromEntries(fields.map(([field, schema]) => [field, exampleOf(fieldSchema(schema))]));

    expect(catalogRecordResponseSchema.safeParse(record).success).toBe(true);
  });
});
