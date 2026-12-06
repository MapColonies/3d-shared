# 3d-shared

Shared contracts of the 3D services: the ingestion request, the ShapeMetadata shapefile, the Jobnik jobs and tasks, and the catalog record.

## Where things live

| What | File |
|---|---|
| Every metadata field (validation, limit, message, OpenAPI example) and the field groups | `src/schemas/ingestion/metadata.schema.ts` |
| Limits, ShapeMetadata columns and validation messages | `src/constants/ingestion/constants.ts` |
| Product types, Jobnik job, stage and storage names | `src/constants/core/constants.ts` |
| Ingestion request | `src/schemas/ingestion/payload.schema.ts` |
| ShapeMetadata row (built from the column map and the groups) | `src/schemas/ingestion/shapeMetadata.schema.ts` |
| Jobnik job data | `src/schemas/core/job.schema.ts` |
| Jobnik ingestion tasks | `src/schemas/ingestion/task.schema.ts` |
| Jobnik delete tasks (the ingestion cleanup stage reuses delete files) | `src/schemas/deletion/task.schema.ts` |
| Catalog record returned by the catalog | `src/schemas/catalog/record.schema.ts` |
| Types | `src/types/**/*.type.ts`, inferred from the schemas, next to their schema's folder |
| Helpers | `src/utils/*.utils.ts` |

## Field order and groups

`jobRecordMetadataFields` lists the record fields once, in the order of the catalog record and its OpenAPI yaml.
Each group picks the fields that come from one source.

| Group | Source |
|---|---|
| `payloadFields` | the ingestion request (client) |
| `productShapefileFields` | Product.shp |
| `shapeMetadataProductFields` | ShapeMetadata, same value in every row |
| `partsSummaryFields` | ShapeMetadata, per part, summarized into the record |
| `partFields` | ShapeMetadata, per part, parts table only |
| `catalogFields` | filled by the catalog |

## Adding or changing a field

1. Define or change the field once in `metadata.schema.ts`.
2. If it is a record field, add it to `jobRecordMetadataFields` in its place, and pick it in the group of its source.
3. If it comes from the ShapeMetadata, add its column to `SHAPE_METADATA_COLUMNS`.
4. Run `npm run generate:openapi` and `npm test`.

The field definitions follow the Confluence pages "3D Record CSW Data" and "3D Record Parts (WFS) Data".
