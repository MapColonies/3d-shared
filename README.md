# 3d-shared

Shared contracts of the 3D services: the ingestion request, the Product and ShapeMetadata shapefiles, the Jobnik jobs, stages and tasks, and the catalog record.

## Where things live

| What | File |
|---|---|
| Every metadata field (validation, limit, message, OpenAPI example) and the field groups | `src/schemas/ingestion/metadata.schema.ts` |
| Limits, Product and ShapeMetadata columns and validation messages | `src/constants/ingestion/constants.ts` |
| Product types, Jobnik job, stage and storage names | `src/constants/core/constants.ts` |
| Ingestion request | `src/schemas/ingestion/payload.schema.ts` |
| Product and ShapeMetadata rows (built from the column maps and the field rules) | `src/schemas/ingestion/shapeMetadata.schema.ts` |
| Jobnik job data | `src/schemas/core/job.schema.ts` |
| Jobnik ingestion stage and task data | `src/schemas/ingestion/stage.schema.ts` |
| Jobnik delete stage data (the ingestion cleanup stage reuses delete files) | `src/schemas/deletion/stage.schema.ts` |
| Catalog record returned by the catalog | `src/schemas/catalog/record.schema.ts` |
| Types | `src/types/<folder>/<schema name>.ts`, inferred from the schemas |
| Helpers | `src/utils/*.ts` |

## Field order and groups

`jobRecordMetadataFields` lists the record fields once, in the order of the catalog record and its OpenAPI yaml.
Each group picks the fields that come from one source.

| Group | Source |
|---|---|
| `payloadFields` | the ingestion request (client) |
| `productShapefileFields` | Product.shp: its Polygon or MultiPolygon (footprint), the product attributes and the summary of its parts |
| `catalogFields` | filled by the catalog |

`partFields` are the fields of one ShapeMetadata row, one row per part with its Polygon or MultiPolygon (`footprint`), stored in the parts table. Each row has its own
name, production time and producer; its `prodID` must be the `prodID` of Product.shp, which links the parts to the record.

Product.shp and ShapeMetadata.shp use the same short column names (`PRODUCT_SHAPEFILE_COLUMNS`, `SHAPE_METADATA_COLUMNS`),
since a shapefile column name has at most 10 characters. `extractProductShapefileRow` and `extractShapeMetadataRows` read a whole
feature; the `footprint` is mapped like any field, to the feature's `geometry`.

## Adding or changing a field

1. Define or change the field once in `metadata.schema.ts`.
2. If it is a record field, add it to `jobRecordMetadataFields` in its place, and pick it in the group of its source.
3. If it comes from a shapefile, add its column to `PRODUCT_SHAPEFILE_COLUMNS` or `SHAPE_METADATA_COLUMNS`.
4. Run `npm run generate:openapi` and `npm test`.

The field definitions follow the Confluence pages "3D Record CSW Data" and "3D Record Parts (WFS) Data".
