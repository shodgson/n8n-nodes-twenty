/**
 * Regenerates `nodes/Twenty/properties.generated.json` from the vendored
 * Twenty OpenAPI document.
 *
 * This is a development-only helper. The output is committed, so the published
 * package has no runtime dependency on `@devlikeapro/n8n-openapi-node`.
 *
 * Usage: npm run generate
 */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { N8NPropertiesBuilder } = require('@devlikeapro/n8n-openapi-node');
const openApiDocument = require('../openapi/twenty-v2.59.3-openapi.json');

const properties = new N8NPropertiesBuilder(openApiDocument, {}).build();
const outputPath = new URL('../nodes/Twenty/properties.generated.json', import.meta.url);

writeFileSync(outputPath, `${JSON.stringify(properties, null, '\t')}\n`);

console.log(`Wrote ${properties.length} properties to nodes/Twenty/properties.generated.json`);
