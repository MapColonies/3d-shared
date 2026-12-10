import type { z } from 'zod';
import { PRODUCT_SHAPEFILE_COLUMNS, SHAPE_METADATA_COLUMNS } from '../constants/ingestion';
import { productShapefileRowSchema, shapeMetadataRowSchema } from '../schemas/ingestion/shapeMetadata.schema';
import type { ProductShapefileRow, ShapefileFeature, ShapeMetadataResult, ShapeMetadataRow } from '../types/ingestion/shapeMetadata';

const toColumn = (columns: Partial<Record<string, { column: string }>>, name: string | number): string =>
  columns[String(name)]?.column ?? String(name);

const toErrors = (prefix: string, columns: Partial<Record<string, { column: string }>>, issues: z.ZodIssue[]): string[] =>
  issues.map(
    (issue) =>
      `${prefix}: ${issue.path
        .filter((name) => name !== 'properties')
        .map((name) => toColumn(columns, name))
        .join('.')} ${issue.message}`
  );

export const extractProductShapefileRow = (feature: ShapefileFeature): ShapeMetadataResult<ProductShapefileRow> => {
  const result = productShapefileRowSchema.safeParse(feature);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, errors: toErrors('Product', PRODUCT_SHAPEFILE_COLUMNS, result.error.issues) };
};

export const extractShapeMetadataRow = (feature: ShapefileFeature): ShapeMetadataResult<ShapeMetadataRow> => {
  const result = shapeMetadataRowSchema.safeParse(feature);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, errors: toErrors('ShapeMetadata', SHAPE_METADATA_COLUMNS, result.error.issues) };
};

export const extractShapeMetadataRows = (features: ShapefileFeature[], productId?: string): ShapeMetadataResult<ShapeMetadataRow[]> => {
  const data: ShapeMetadataRow[] = [];
  const errors: string[] = [];
  features.forEach((feature, index) => {
    const prefix = `ShapeMetadata row ${index + 1}`;
    const result = shapeMetadataRowSchema.safeParse(feature);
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
  if (features.length === 0) {
    errors.push('ShapeMetadata: must contain at least one row');
  }
  return errors.length === 0 ? { success: true, data } : { success: false, errors };
};
