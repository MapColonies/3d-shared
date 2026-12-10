import { z } from 'zod';
import {
  PRODUCT_SHAPEFILE_COLUMNS,
  SHAPE_METADATA_COLUMNS,
  SHAPE_METADATA_LIST_SEPARATOR,
  VALIDATION_MESSAGES as MESSAGES,
} from '../../constants/ingestion';
import { partFields, productShapefileFields, refineRecordRanges } from './metadata.schema';

type Cell = 'text' | 'number' | 'list' | 'date' | 'geometry';

interface Column {
  column: string;
  cell: Cell;
}

const errorMap =
  (message: string): z.ZodErrorMap =>
  (issue) => ({
    message:
      issue.code === z.ZodIssueCode.invalid_type && (issue.received === 'undefined' || issue.received === 'null') ? MESSAGES.mandatory : message,
  });

const blankToUndefined = (value: unknown): unknown => (value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value);

const toDate = (value: unknown): unknown => {
  if (typeof value === 'object' && value !== null && 'year' in value && 'month' in value && 'day' in value) {
    const [year, month, day] = [Number(value.year), Number(value.month), Number(value.day)];
    const date = new Date(Date.UTC(year, month - 1, day));
    const isRealDay = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
    return isRealDay ? date : new Date(Number.NaN);
  }
  return typeof value === 'string' ? new Date(value) : value;
};

const toList = (value: string): string[] => [
  ...new Set(
    value
      .split(SHAPE_METADATA_LIST_SEPARATOR)
      .map((item) => item.trim())
      .filter((item) => item !== '')
  ),
];

const cells: Record<Cell, z.ZodTypeAny> = {
  text: z
    .string({ errorMap: errorMap(MESSAGES.text) })
    .trim()
    .min(1, MESSAGES.mandatory),
  number: z.number({ errorMap: errorMap(MESSAGES.number) }).finite(MESSAGES.number),
  list: z.string({ errorMap: errorMap(MESSAGES.list) }).transform(toList),
  date: z.preprocess(toDate, z.date({ errorMap: errorMap(MESSAGES.date) })).transform((date) => date.toISOString()),
  geometry: z.unknown(),
};

const columnSchema = (field: z.ZodTypeAny, cell: Cell): z.ZodTypeAny => {
  const schema = cells[cell].pipe(field);
  return field.isOptional() ? z.preprocess(blankToUndefined, schema.optional()) : schema;
};

const toRow = (feature: unknown): Record<string, unknown> => {
  const { geometry, properties } = feature as { geometry: unknown; properties: Record<string, unknown> | null };
  return { ...properties, geometry };
};

const rowSchema = <Fields extends z.ZodRawShape>(
  fields: Fields,
  columns: Record<keyof Fields, Column>
): z.ZodEffects<z.ZodEffects<z.ZodObject<z.ZodRawShape>, Record<string, unknown>, unknown>, z.output<z.ZodObject<Fields>>, unknown> => {
  const entries = Object.entries(columns) as [keyof Fields & string, Column][];
  return z
    .preprocess(
      toRow,
      z.object(Object.fromEntries(entries.map(([field, { column, cell }]) => [column, columnSchema(fields[field] as z.ZodTypeAny, cell)])))
    )
    .transform((row) => Object.fromEntries(entries.map(([field, { column }]) => [field, row[column]])) as z.output<z.ZodObject<Fields>>);
};

export const productShapefileRowSchema = rowSchema(productShapefileFields, PRODUCT_SHAPEFILE_COLUMNS).superRefine(refineRecordRanges);

export const shapeMetadataRowSchema = rowSchema(partFields, SHAPE_METADATA_COLUMNS).superRefine(refineRecordRanges);
