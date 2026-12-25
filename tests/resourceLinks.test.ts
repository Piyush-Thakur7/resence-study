import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SUBJECTS as BCA_SUBJECTS } from '../src/data/syllabus';
import { BBA_SUBJECTS } from '../src/data/bbaSyllabus';
import { ALL_PYQ_ENTRIES } from '../src/data/pyqCatalog';
import { PLAYLIST_THUMBNAILS, getWebpThumbnailUrl } from '../src/data/videoThumbnails';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function checkLocalAsset(url: string): boolean {
  const rel = url.replace(/^\/+/, '');
  const fullPath = path.join(PUBLIC_DIR, rel);
  if (!fs.existsSync(fullPath)) return false;
  const stat = fs.statSync(fullPath);
  return stat.isFile() && stat.size > 0;
}

describe('Resource link integrity across all BCA & BBA courses', () => {
  it('ensures every referenced local syllabus, notes, and model paper PDF exists and is non-empty', () => {
    const allSubjects = [...BCA_SUBJECTS, ...BBA_SUBJECTS];
    const missing: string[] = [];
    let checked = 0;

    for (const sub of allSubjects) {
      if (sub.syllabusPdf && sub.syllabusPdf.startsWith('/')) {
        checked += 1;
        if (!checkLocalAsset(sub.syllabusPdf)) {
          missing.push(`${sub.id} syllabusPdf -> ${sub.syllabusPdf}`);
        }
      }
      for (const doc of sub.noteDocs ?? []) {
        if (doc.url.startsWith('/')) {
          checked += 1;
          if (!checkLocalAsset(doc.url)) {
            missing.push(`${sub.id} noteDoc (${doc.title}) -> ${doc.url}`);
          }
        }
      }
      for (const doc of sub.modelPaperDocs ?? []) {
        if (doc.url.startsWith('/')) {
          checked += 1;
          if (!checkLocalAsset(doc.url)) {
            missing.push(`${sub.id} modelPaperDoc (${doc.title}) -> ${doc.url}`);
          }
        }
      }
    }

    for (const entry of ALL_PYQ_ENTRIES) {
      if (entry.url && entry.url.startsWith('/')) {
        checked += 1;
        if (!checkLocalAsset(entry.url)) {
          missing.push(`PYQ ${entry.id} -> ${entry.url}`);
        }
      }
    }

    expect(checked).toBeGreaterThan(100);
    expect(missing).toEqual([]);
  });

  it('validates YouTube thumbnail URLs and WebP upgrade mapping', () => {
    const urls = Object.values(PLAYLIST_THUMBNAILS);
    expect(urls.length).toBeGreaterThan(20);
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\/i\.ytimg\.com\/vi\/[A-Za-z0-9_-]+\/hqdefault\.jpg$/);
      const webp = getWebpThumbnailUrl(url);
      expect(webp).toMatch(/^https:\/\/i\.ytimg\.com\/vi_webp\/[A-Za-z0-9_-]+\/hqdefault\.webp$/);
    }
    expect(getWebpThumbnailUrl(null)).toBeNull();
  });
});
