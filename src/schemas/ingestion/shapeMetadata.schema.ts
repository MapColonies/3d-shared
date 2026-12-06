import { z } from 'zod';
import { SHAPE_METADATA_COLUMNS, SHAPE_METADATA_LIST_SEPARATOR, VALIDATION_MESSAGES as MESSAGES } from '../../constants/ingestion';
import { refineRecordRanges, shapeMetadataFields } from './metadata.schema';

type ShapeMetadataField = keyof typeof shapeMetadataFields;
type Cell = (typeof SHAPE_METADATA_COLUMNS)[keyof typeof SHAPE_METADATA_COLUMNS]['cell'];
type ShapeMetadataValues = z.output<z.ZodObject<typeof shapeMetadataFields>>;

const columns: Record<ShapeMetadataField, { column: string; cell: Cell }> = SHAPE_METADATA_COLUMNS;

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

const entries = Object.entries(columns) as [ShapeMetadataField, { column: string; cell: Cell }][];

export const shapeMetadataRowSchema = z
  .object(Object.fromEntries(entries.map(([field, { column, cell }]) => [column, columnSchema(shapeMetadataFields[field], cell)])))
  .transform((row) => Object.fromEntries(entries.map(([field, { column }]) => [field, row[column]])) as ShapeMetadataValues)
  .superRefine(refineRecordRanges)
  .refine((row) => new Date(row.imagingTimeEndUTC) <= new Date(), { path: ['imagingTimeEndUTC'], message: 'must not be in the future' });
