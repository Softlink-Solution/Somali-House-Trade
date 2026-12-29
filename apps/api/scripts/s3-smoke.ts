/**
 * Storage smoke test — verifies the SeaweedFS S3 setup end to end:
 *   1. Signed PUT uploads a test object.
 *   2. Unsigned GET is REJECTED (anonymous access disabled).
 *   3. Presigned GET returns the object (signed links work).
 *
 * Run: pnpm --filter api s3:smoke   (from repo root)
 */
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const endpoint = process.env.S3_ENDPOINT ?? 'http://localhost:8333';
const bucket = process.env.S3_BUCKET ?? 'sth-files';
const key = 'dev-smoke.txt';
const body = `sth smoke ${new Date().toISOString()}`;

const client = new S3Client({
  endpoint,
  region: process.env.S3_REGION ?? 'us-east-1',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
  },
});

let failures = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
};

async function main() {
  // 1. Signed upload
  try {
    await client.send(
      new PutObjectCommand({ Bucket: bucket, Key: key, Body: body }),
    );
    check('signed PUT upload', true);
  } catch (err) {
    check('signed PUT upload', false, String(err));
    client.destroy();
    process.exitCode = 1;
    return;
  }

  // 2. Unsigned GET must be refused
  const unsignedUrl = `${endpoint}/${bucket}/${key}`;
  const unsigned = await fetch(unsignedUrl);
  check(
    'unsigned GET rejected',
    unsigned.status === 403 || unsigned.status === 401,
    `HTTP ${unsigned.status}`,
  );

  // 3. Presigned GET must work
  const signedUrl = await getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 300 },
  );
  const signed = await fetch(signedUrl);
  const text = signed.ok ? await signed.text() : '';
  check(
    'presigned GET works',
    signed.ok && text === body,
    `HTTP ${signed.status}`,
  );

  console.log(
    failures === 0
      ? '\nAll storage checks passed.'
      : `\n${failures} check(s) FAILED.`,
  );
  client.destroy();
  process.exitCode = failures === 0 ? 0 : 1;
}

void main();
