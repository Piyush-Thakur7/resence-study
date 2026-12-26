import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { SEM1_FLASHCARDS } from '../src/data/sem1Flashcards';
import { getSubjectFlashcards } from '../src/data/allFlashcards';
import { C_PROGRAMS, UNIT2_LESSON_FLOWCHARTS } from '../src/data/cPrograms';
import { STUDENT_AVATARS } from '../src/data/avatars';
import { SUBJECTS as BCA_SUBJECTS } from '../src/data/syllabus';
import { BBA_SUBJECTS } from '../src/data/bbaSyllabus';

describe('Report 3 Academic & Product Deliverables', () => {
  it('1. EVS flashcards cover 5 balanced modules (50 cards total) with zero duplicates', () => {
    const evs = SEM1_FLASHCARDS['bca-1006t'];
    expect(evs).toBeDefined();
    expect(evs.length).toBe(50);

    const byUnit = new Map<string, number>();
    const ids = new Set<string>();
    const fronts = new Set<string>();

    for (const card of evs) {
      expect(card.front.trim().length).toBeGreaterThan(10);
      expect(card.back.trim().length).toBeGreaterThan(15);
      expect(ids.has(card.id)).toBe(false);
      expect(fronts.has(card.front.trim().toLowerCase())).toBe(false);
      ids.add(card.id);
      fronts.add(card.front.trim().toLowerCase());
      byUnit.set(card.unit, (byUnit.get(card.unit) ?? 0) + 1);
    }

    expect(byUnit.size).toBe(5);
    for (const count of byUnit.values()) {
      expect(count).toBe(10);
    }

    // BBA Sem 1 EVS shares the same curated 50-card bank
    const bbaEvs = BBA_SUBJECTS.find((s) => s.id === 'bba-vac101');
    expect(bbaEvs).toBeDefined();
    expect(getSubjectFlashcards(bbaEvs!).length).toBe(50);
  });

  it('2. C Programming library has all 20 programs across Number (11), Array (5), and Matrix (4) with complete fields', () => {
    expect(C_PROGRAMS.length).toBe(20);
    expect(C_PROGRAMS.filter((p) => p.category === 'number').length).toBe(11);
    expect(C_PROGRAMS.filter((p) => p.category === 'array').length).toBe(5);
    expect(C_PROGRAMS.filter((p) => p.category === 'matrix').length).toBe(4);

    C_PROGRAMS.forEach((p, idx) => {
      expect(p.number).toBe(idx + 1);
      expect(p.problemStatement.length).toBeGreaterThan(20);
      expect(p.logic.length).toBeGreaterThan(30);
      expect(p.algorithm.length).toBeGreaterThanOrEqual(4);
      expect(p.flowchart.title.length).toBeGreaterThan(5);
      expect(p.code).toContain('#include <stdio.h>');
      expect(p.code).toContain('int main');
      expect(p.sampleIO.length).toBeGreaterThanOrEqual(2);
      expect(p.edgeCases.length).toBeGreaterThanOrEqual(2);
    });

    // Program 1 (Palindrome) explains both right-to-left & left-to-right digit processing
    const pal = C_PROGRAMS[0];
    expect(pal.title.toLowerCase()).toContain('palindrome');
    expect(pal.digitNote?.toLowerCase()).toContain('left-to-right');
    expect(pal.digitNote?.toLowerCase()).toContain('right-to-left');
  });

  it('3. Unit II lesson flowcharts cover Sequence, Selection (Even/Odd), Repetition, and Nested Loop', () => {
    expect(UNIT2_LESSON_FLOWCHARTS.length).toBe(4);
    const kinds = UNIT2_LESSON_FLOWCHARTS.map((f) => f.spec.kind);
    expect(kinds).toEqual(['sequence', 'if-else', 'loop', 'nested-loop']);
  });

  it('4. Student avatars include 16 original illustrated/sticker options backed by real WebP assets', () => {
    expect(STUDENT_AVATARS.length).toBe(16);
    expect(STUDENT_AVATARS.filter((a) => a.style === 'illustrated').length).toBe(8);
    expect(STUDENT_AVATARS.filter((a) => a.style === 'sticker').length).toBe(8);

    const ids = new Set<string>();
    const publicDir = path.resolve(__dirname, '..', 'public');
    for (const av of STUDENT_AVATARS) {
      expect(ids.has(av.id)).toBe(false);
      ids.add(av.id);
      const diskPath = path.join(publicDir, av.src.replace(/^\//, ''));
      expect(existsSync(diskPath)).toBe(true);
    }
  });

  it('5. All 8 Semester 5 subjects have verified Table-X metadata, pending-verification flag, and separated supplementary outlines', () => {
    const sem5 = BCA_SUBJECTS.filter((s) => s.semester === 5);
    expect(sem5.length).toBe(8);

    for (const sub of sem5) {
      expect(sub.ltp).toBeTruthy();
      expect(sub.credits).toBeGreaterThan(0);
      expect(sub.syllabusStatus).toBe('pending-official-detail');
      expect(sub.syllabusOfficialNote).toBeTruthy();
      expect(sub.supplementaryOutline).toBeDefined();
      expect(sub.supplementaryOutline!.units.length).toBeGreaterThanOrEqual(3);
      expect(sub.supplementaryOutline!.source.toLowerCase()).toContain('supplementary');
    }
  });
});
