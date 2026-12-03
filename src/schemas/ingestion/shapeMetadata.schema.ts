import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '../../constants/ingestion/messages';
import { SHAPE_METADATA_FIELDS as FIELDS, SHAPE_METADATA_LIST_SEPARATOR } from '../../constants/ingestion/shapeMetadata';
import {
  maxAbsoluteAccuracyCEP90Schema,
  maxAbsoluteAccuracyLEP90Schema,
  maxAbsoluteAccuracySEP90Schema,
  maxRelativeAccuracyCEP90Schema,
  maxRelativeAccuracyLEP90Schema,
  maxRelativeAccuracySEP90Schema,
  maxResolutionMeterSchema,
  minResolutionMeterSchema,
  producerNameSchema,
  productIdSchema,
  productionSystemSchema,
  productionSystemVersionSchema,
  productNameSchema,
  regionSchema,
  sensorsSchema,
  srsIdSchema,
  srsNameSchema,
} from '../fields/fields.schema';

const errorMap =
  (message: string): z.ZodErrorMap =>
  (issue) => ({
    message:
      issue.code === z.ZodIssueCode.invalid_type && (issue.received === 'undefined' || issue.received === 'null') ? MESSAGES.mandatory : message,
  });

const blankToUndefined = (value: unknown): unknown => (value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value);

const optional = <T extends z.ZodTypeAny>(schema: T): z.ZodEffects<z.ZodOptional<T>, z.output<T> | undefined, unknown> =>
  z.preprocess(blankToUndefined, schema.optional());

const textCell = z
  .string({ errorMap: errorMap(MESSAGES.text) })
  .trim()
  .min(1, MESSAGES.mandatory);

const numberCell = z.number({ errorMap: errorMap(MESSAGES.number) }).finite(MESSAGES.number);

const listCell = z.string({ errorMap: errorMap(MESSAGES.list) }).transform((value) => [
  ...new Set(
    value
      .split(SHAPE_METADATA_LIST_SEPARATOR)
      .map((item) => item.trim())
      .filter((item) => item !== '')
  ),
]);

const dateCell = z.preprocess(
  (value) => {
    if (typeof value === 'object' && value !== null && 'year' in value && 'month' in value && 'day' in value) {
      const [year, month, day] = [Number(value.year), Number(value.month), Number(value.day)];
      const date = new Date(Date.UTC(year, month - 1, day));
      const isRealDay = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
      return isRealDay ? date : new Date(Number.NaN);
    }
    return typeof value === 'string' ? new Date(value) : value;
  },
  z.date({ errorMap: errorMap(MESSAGES.date) })
);

const citiesSchema = z.array(z.string()).min(1, MESSAGES.list);

export const shapeMetadataRowSchema = z
  .object({
    [FIELDS.prodID]: textCell.pipe(productIdSchema),
    [FIELDS.prodName]: z.string({ errorMap: errorMap(MESSAGES.text) }).pipe(productNameSchema),
    [FIELDS.srsId]: textCell.pipe(srsIdSchema),
    [FIELDS.srsName]: textCell.pipe(srsNameSchema),
    [FIELDS.producer]: textCell.pipe(producerNameSchema),
    [FIELDS.prodSys]: textCell.pipe(productionSystemSchema),
    [FIELDS.prodVer]: textCell.pipe(productionSystemVersionSchema),
    [FIELDS.prodDate]: dateCell,
    [FIELDS.dateStart]: dateCell,
    [FIELDS.dateEnd]: dateCell,
    [FIELDS.minResM]: numberCell.pipe(minResolutionMeterSchema),
    [FIELDS.maxResM]: numberCell.pipe(maxResolutionMeterSchema),
    [FIELDS.absCep90]: numberCell.pipe(maxAbsoluteAccuracyCEP90Schema),
    [FIELDS.absLep90]: numberCell.pipe(maxAbsoluteAccuracyLEP90Schema),
    [FIELDS.sensors]: listCell.pipe(sensorsSchema),
    [FIELDS.id]: numberCell.int(MESSAGES.integer).nonnegative(MESSAGES.integer),
    [FIELDS.countries]: listCell.pipe(regionSchema),
    [FIELDS.absSep90]: optional(numberCell.pipe(maxAbsoluteAccuracySEP90Schema)),
    [FIELDS.relCep90]: optional(numberCell.pipe(maxRelativeAccuracyCEP90Schema)),
    [FIELDS.relLep90]: optional(numberCell.pipe(maxRelativeAccuracyLEP90Schema)),
    [FIELDS.relSep90]: optional(numberCell.pipe(maxRelativeAccuracySEP90Schema)),
    [FIELDS.desc]: optional(textCell),
    [FIELDS.cities]: optional(listCell.pipe(citiesSchema)),
    [FIELDS.inliersAmt]: optional(numberCell),
    [FIELDS.accAlg]: optional(textCell),
    [FIELDS.mean]: optional(numberCell),
    [FIELDS.std]: optional(numberCell),
  })
  .refine((row) => row.minResM <= row.maxResM, { path: [FIELDS.minResM], message: `must not be greater than ${FIELDS.maxResM}` })
  .refine((row) => row.dateStart <= row.dateEnd, { path: [FIELDS.dateStart], message: `must not be later than ${FIELDS.dateEnd}` })
  .refine((row) => row.dateEnd <= new Date(), { path: [FIELDS.dateEnd], message: 'must not be in the future' })
  .transform((row) => ({
    productId: row.prodID,
    productName: row.prodName,
    srsId: row.srsId,
    srsName: row.srsName,
    producerName: row.producer,
    productionSystem: row.prodSys,
    productionSystemVersion: row.prodVer,
    productionDate: row.prodDate.toISOString(),
    imagingTimeBeginUTC: row.dateStart,
    imagingTimeEndUTC: row.dateEnd,
    minResolutionMeter: row.minResM,
    maxResolutionMeter: row.maxResM,
    maxAbsoluteAccuracyCEP90: row.absCep90,
    maxAbsoluteAccuracyLEP90: row.absLep90,
    maxAbsoluteAccuracySEP90: row.absSep90,
    maxRelativeAccuracyCEP90: row.relCep90,
    maxRelativeAccuracyLEP90: row.relLep90,
    maxRelativeAccuracySEP90: row.relSep90,
    sensors: row.sensors,
    partId: row.id,
    description: row.desc,
    countries: row.countries,
    cities: row.cities,
    inliersAmt: row.inliersAmt,
    accAlg: row.accAlg,
    mean: row.mean,
    std: row.std,
  }));
