import { z } from 'zod';
import {
  PRODUCT_SHAPEFILE_COLUMNS,
  SHAPE_METADATA_COLUMNS,
  SHAPE_METADATA_LIST_SEPARATOR,
  VALIDATION_MESSAGES as MESSAGES,
} from '../../constants/ingestion';
import { partFields, productShapefileFields, refineRecordRanges } from './metadata.schema';

type Cell = 'text' | 'number' | 'list' | 'date';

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
};

const columnSchema = (field: z.ZodTypeAny, cell: Cell): z.ZodTypeAny => {
  const schema = cells[cell].pipe(field);
  return field.isOptional() ? z.preprocess(blankToUndefined, schema.optional()) : schema;
};

type Columns<Fields> = Record<Exclude<keyof Fields, 'footprint'>, Column>;

const featureSchema = <Fields extends z.ZodRawShape & { footprint: z.ZodTypeAny }>(
  fields: Fields,
  columns: Columns<Fields>
): z.ZodEffects<z.ZodObject<z.ZodRawShape>, z.output<z.ZodObject<Fields>>> => {
  const entries = Object.entries(columns) as [Exclude<keyof Fields, 'footprint'> & string, Column][];
  const attributes = z.object(
    Object.fromEntries(entries.map(([field, { column, cell }]) => [column, columnSchema(fields[field] as z.ZodTypeAny, cell)]))
  );
  return z
    .object({ geometry: fields.footprint, properties: z.preprocess((properties) => properties ?? {}, attributes) })
    .transform(
      ({ geometry, properties }) =>
        ({ ...Object.fromEntries(entries.map(([field, { column }]) => [field, properties[column]])), footprint: geometry as unknown }) as z.output<
          z.ZodObject<Fields>
        >
    );
};

export const productShapefileRowSchema = featureSchema(productShapefileFields, PRODUCT_SHAPEFILE_COLUMNS).superRefine(refineRecordRanges);

export const shapeMetadataRowSchema = featureSchema(partFields, SHAPE_METADATA_COLUMNS).superRefine(refineRecordRanges);
