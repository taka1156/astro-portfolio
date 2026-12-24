#!/usr/bin/env node
/**
 * R2 (MinIO) の cms バケットから、実行したディレクトリの public/{namespace}/ へ
 * コンテンツと画像を同期するスクリプト
 * 使い方: cms-sync <namespace...>（例: cms-sync portfolio。実行したディレクトリに .env があれば読み込む）
 * 環境変数:
 *   R2_ENDPOINT
 *   R2_BUCKET (default: cms)
 *   R2_ACCESS_KEY_ID
 *   R2_SECRET_ACCESS_KEY
 */

import { existsSync } from 'fs';
import { writeFile, mkdir } from 'fs/promises';
import { join, dirname, extname } from 'path';
import {
  S3Client,
  ListObjectsV2Command,
  GetObjectCommand
} from '@aws-sdk/client-s3';

const ROOT = process.cwd();
const PUBLIC = join(ROOT, 'public');

if (existsSync(join(ROOT, '.env'))) process.loadEnvFile(join(ROOT, '.env'));

const NAMESPACES = process.argv.slice(2);
if (NAMESPACES.length === 0) {
  console.error('usage: cms-sync <namespace...>');
  process.exit(1);
}

const R2_URL = process.env.R2_ENDPOINT || 'http://localhost:9000';
const BUCKET = process.env.R2_BUCKET || 'cms';
const IMAGE_EXTENSIONS = new Set(['.png', '.svg', '.jpg', '.jpeg', '.webp']);

const s3 = new S3Client({
  endpoint: R2_URL,
  region: 'auto',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? ''
  }
});

// key: R2上のオブジェクトキー(例: "blog/contents/all.json")
// destPath: 保存先のローカル絶対パス
async function download(key: string, destPath: string): Promise<void> {
  const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
  if (!res.Body) throw new Error('empty body');
  const buf = Buffer.from(await res.Body.transformToByteArray());
  await mkdir(dirname(destPath), { recursive: true });
  await writeFile(destPath, buf);
  console.log('  ✓', destPath.replace(ROOT, ''));
}

async function listAllKeys(prefix: string): Promise<string[]> {
  const keys: string[] = [];
  let continuationToken: string | undefined;

  do {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: BUCKET,
        Prefix: prefix,
        ContinuationToken: continuationToken
      })
    );
    for (const obj of res.Contents ?? []) {
      if (obj.Key) keys.push(obj.Key);
    }
    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  return keys;
}

async function syncContents(namespace: string): Promise<void> {
  console.log(`\n[${namespace}/contents]`);
  for (const file of ['all.json', 'category.json', 'tag.json']) {
    const key = `${namespace}/contents/${file}`;
    await download(key, join(PUBLIC, namespace, 'contents', file)).catch((e) =>
      console.warn(`  ! skip ${key}:`, e.message)
    );
  }
}

async function syncImages(namespace: string): Promise<void> {
  const prefix = `${namespace}/images/`;
  console.log(`\n[${namespace}/images] listing ${prefix} ...`);

  let keys: string[];
  try {
    keys = await listAllKeys(prefix);
  } catch (e) {
    console.warn(
      `  ! skip ${namespace} images (list failed):`,
      e instanceof Error ? e.message : e
    );
    return;
  }

  const imageKeys = keys.filter((key) =>
    IMAGE_EXTENSIONS.has(extname(key).toLowerCase())
  );
  console.log(`  found ${imageKeys.length} images`);

  for (const key of imageKeys) {
    const relativePath = key.replace(`${namespace}/`, ''); // "images/category/backend.svg"
    const destPath = join(PUBLIC, namespace, relativePath);

    await download(key, destPath).catch((e) =>
      console.warn(`  ! skip ${key}:`, e.message)
    );
  }
}

async function syncNamespace(namespace: string): Promise<void> {
  console.log(`\n=== Syncing ${namespace} ===`);
  await syncContents(namespace);
  await syncImages(namespace);
}

async function main(): Promise<void> {
  for (const namespace of NAMESPACES) {
    await syncNamespace(namespace);
  }
  console.log('\nDone.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
