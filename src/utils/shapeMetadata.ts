import type { z } from 'zod';
import { PRODUCT_SHAPEFILE_COLUMNS, SHAPE_METADATA_COLUMNS } from '../constants/ingestion';
import { productShapefileRowSchema, shapeMetadataRowSchema } from '../schemas/ingestion/shapeMetadata.schema';
import type { ProductShapefileRow, ShapeMetadataResult, ShapeMetadataRow } from '../types/ingestion/shapeMetadata';

const toColumn = (columns: Partial<Record<string, { column: string }>>, name: string | number): string =>
  columns[String(name)]?.column ?? String(name);

const toErrors = (prefix: string, columns: Partial<Record<string, { column: string }>>, issues: z.ZodIssue[]): string[] =>
  issues.map((issue) => `${prefix}: ${issue.path.map((name) => toColumn(columns, name)).join('.')} ${issue.message}`);

export const extractProductShapefileRow = (properties: Record<string, unknown>): ShapeMetadataResult<ProductShapefileRow> => {
  const result = productShapefileRowSchema.safeParse(properties);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, errors: toErrors('Product', PRODUCT_SHAPEFILE_COLUMNS, result.error.issues) };
};

export const extractShapeMetadataRow = (properties: Record<string, unknown>): ShapeMetadataResult<ShapeMetadataRow> => {
  const result = shapeMetadataRowSchema.safeParse(properties);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, errors: toErrors('ShapeMetadata', SHAPE_METADATA_COLUMNS, result.error.issues) };
};

export const extractShapeMetadataRows = (rows: Record<string, unknown>[], productId?: string): ShapeMetadataResult<ShapeMetadataRow[]> => {
  const data: ShapeMetadataRow[] = [];
  const errors: string[] = [];
  rows.forEach((properties, index) => {
    const prefix = `ShapeMetadata row ${index + 1}`;
    const result = shapeMetadataRowSchema.safeParse(properties);
    if (!result.success) {
      errors.push(...toErrors(prefix, SHAPE_METADATA_COLUMNS, result.error.issues));
    } else if (productId !== undefined && result.data.productId !== productId) {
      errors.push(
        `${prefix}: ${SHAPE_METADATA_COLUMNS.productId.column} must be ${productId}, the ${PRODUCT_SHAPEFILE_COLUMNS.productId.column} of the Product`
      );
    } else {
      data.push(result.data);
    }
  });
  if (rows.length === 0) {
    errors.push('ShapeMetadata: must contain at least one row');
  }
  return errors.length === 0 ? { success: true, data } : { success: false, errors };
};
