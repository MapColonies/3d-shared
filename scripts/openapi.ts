import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { stringify } from 'yaml';
import { version } from '../package.json';
import { catalogRecordResponseSchema } from '../src/schemas/catalog';

const CATALOG_RECORD_OPENAPI_PATH = join(__dirname, '..', 'openapi', 'catalogRecord.yaml');

const buildCatalogRecordOpenApi = (): string => {
  const registry = new OpenAPIRegistry();
  registry.register('catalogRecordResponse', catalogRecordResponseSchema);

  const document = new OpenApiGeneratorV3(registry.definitions).generateComponents();

  return stringify({ openapi: '3.0.3', info: { title: '3D catalog record', version }, paths: {}, ...document }, { aliasDuplicateObjects: false });
};

if (require.main === module) {
  writeFileSync(CATALOG_RECORD_OPENAPI_PATH, buildCatalogRecordOpenApi());
}

export { CATALOG_RECORD_OPENAPI_PATH, buildCatalogRecordOpenApi };
