import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { nginxHeaders } from '../../deploy/security-headers.mjs';
import { serve } from '../parity/site.mjs';

const [dir, port, prefix = ''] = process.argv.slice(2);
const conf = readFileSync(new URL('../../deploy/nginx.conf', import.meta.url), 'utf8');
const { url } = await serve(resolve(dir), Number(port), prefix, nginxHeaders(conf));
console.log(`serving ${resolve(dir)} at ${url}`);
