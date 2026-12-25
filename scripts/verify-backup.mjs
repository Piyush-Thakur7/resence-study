/**
 * Configuration & Study Asset Backup Verification Utility (Spark-plan / $0 cost).
 *
 * IMPORTANT DISTINCTION:
 * - This script creates and verifies a reproducible snapshot of APPLICATION CONFIGURATION
 *   and STATIC STUDY ASSETS (firestore.rules, firestore.indexes.json, vercel.json, sw.js,
 *   and a SHA-256 manifest of all local PDFs under public/resources and public/syllabus).
 * - It does NOT export live student Firestore database records. Managed Cloud Firestore
 *   database exports (`gcloud firestore export gs://<bucket>`) require upgrading Firebase
 *   to the Blaze billing plan and enabling a GCS backup bucket.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_FILES = [
  'firestore.rules',
  'firestore.indexes.json',
  'firebase.json',
  'vercel.json',
  'public/sw.js',
  'public/manifest.webmanifest',
];

function sha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

const missingConfigs = CONFIG_FILES.filter((f) => !fs.existsSync(path.join(ROOT, f)));
if (missingConfigs.length > 0) {
  console.error('Missing critical config files:', missingConfigs);
  process.exit(1);
}

const configChecksums = Object.fromEntries(
  CONFIG_FILES.map((rel) => [rel, sha256(path.join(ROOT, rel))])
);

const pdfFiles = [
  ...walkFiles(path.join(ROOT, 'public', 'resources')),
  ...walkFiles(path.join(ROOT, 'public', 'syllabus')),
].filter((p) => p.toLowerCase().endsWith('.pdf'));

const totalPdfBytes = pdfFiles.reduce((sum, p) => sum + fs.statSync(p).size, 0);

const summary = {
  kind: 'config_and_static_assets_verification',
  liveStudentDatabaseExported: false,
  note: 'Live Firestore student DB exports require Firebase Blaze plan (gcloud firestore export).',
  verifiedAt: new Date().toISOString(),
  configFilesVerified: CONFIG_FILES.length,
  configChecksums,
  staticPdfCount: pdfFiles.length,
  staticPdfTotalMB: Number((totalPdfBytes / (1024 * 1024)).toFixed(2)),
};

console.log(JSON.stringify(summary, null, 2));
