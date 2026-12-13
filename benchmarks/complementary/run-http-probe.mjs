/**
 * Complementary V1.6.0 HTTP header probe (strictly 4 requests on existing demo URLs).
 * Does not use cache-busting and does not alter historical V1.3 datasets.
 * Note: This complementary observation does not retroactively reconstruct V1.3 conditions.
 *
 * Author & Maintainer: Orlando Ezequiel Salazar Cruz (Ezequie1Sc)
 */

import fs from 'node:fs';
import path from 'node:path';

const OUT_PATH = path.resolve(process.cwd(), 'benchmarks', 'complementary', 'http-headers-probe-v1.6.json');
const ACCEPT = 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8';

const TARGETS = [
  'https://res.cloudinary.com/demo/image/upload/sample',
  'https://res.cloudinary.com/demo/image/upload/q_auto/f_auto/sample',
  'https://res.cloudinary.com/demo/image/upload/q_auto/f_avif/vieste_italy',
  'https://res.cloudinary.com/demo/image/upload/c_limit,w_1920/q_auto/f_avif/vieste_italy',
];

const HEADER_NAMES = [
  'content-type',
  'content-length',
  'cache-control',
  'age',
  'server-timing',
  'x-cache',
  'via',
  'x-cld-error',
];

const results = [];

for (const url of TARGETS) {
  const res = await fetch(url, {
    method: 'HEAD',
    headers: { Accept: ACCEPT },
  });
  const headers = {};
  for (const name of HEADER_NAMES) {
    headers[name] = res.headers.get(name);
  }
  results.push({
    timestampUtc: new Date().toISOString(),
    method: 'HEAD',
    url,
    requestHeaders: { Accept: ACCEPT, 'Save-Data': null },
    status: res.status,
    statusText: res.statusText,
    responseHeaders: headers,
  });
  console.log(res.status, url, '| CT=' + headers['content-type'], '| CL=' + headers['content-length'], '| Age=' + headers['age'], '| Err=' + headers['x-cld-error']);
}

const payload = {
  experiment: 'V1.6.0 Complementary HTTP Header Probe',
  note: 'Complementary observation only; does not retroactively reconstruct V1.3 benchmark conditions or guarantee zero transformation credit consumption.',
  author: 'Orlando Ezequiel Salazar Cruz',
  github: 'Ezequie1Sc',
  runtime: `Node.js ${process.version}`,
  generatedAtUtc: new Date().toISOString(),
  requestCount: results.length,
  results,
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log('Saved:', OUT_PATH);
