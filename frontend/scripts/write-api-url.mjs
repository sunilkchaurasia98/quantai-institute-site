import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const output = new URL('../src/environments/environment.production.ts', import.meta.url);
// Render's frontend build can run without an API_BASE_URL variable. In that
// case, use the deployed Spring Boot service instead of silently generating a
// relative URL that sends API requests back to the static website.
const defaultApiBaseUrl = 'https://quantai-institute-site.onrender.com';
const apiBaseUrl = (process.env.API_BASE_URL || defaultApiBaseUrl).trim().replace(/\/+$/, '');
const source = `export const environment = { apiBaseUrl: ${JSON.stringify(apiBaseUrl)} };\n`;

await writeFile(fileURLToPath(output), source, 'utf8');
console.log(`Frontend API base configured${apiBaseUrl ? `: ${apiBaseUrl}` : ' as relative /api/v1'}.`);
