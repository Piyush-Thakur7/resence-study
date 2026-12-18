import type { SubjectItem } from '../data/syllabus';
import { SEM1_MOCKS, type MockQuestion } from '../data/sem1Mocks';
import { INDIAN_CONSTITUTION_MCQS } from '../data/indianConstitutionMcqs';

export type ExamFormat = 'theory-75' | 'objective-mcq' | 'practical-project';

const OBJECTIVE_SUBJECT_IDS = new Set(['bca-1006t', 'bca-2006t', 'bba-vac101', 'bba-vac201']);

export function getExamFormat(subject: Pick<SubjectItem, 'id' | 'code' | 'theoryMarks'>): ExamFormat {
  if (OBJECTIVE_SUBJECT_IDS.has(subject.id)) {
    return 'objective-mcq';
  }
  const cleanCode = subject.code.trim().toUpperCase();
  if (
    cleanCode.endsWith('R') ||
    cleanCode.endsWith('P') ||
    (subject.theoryMarks ?? '').toLowerCase().includes('dissertation') ||
    (subject.theoryMarks ?? '').toLowerCase().includes('project')
  ) {
    return 'practical-project';
  }
  return 'theory-75';
}

export function getObjectiveMockBank(subjectId: string): MockQuestion[] | null {
  if (subjectId === 'bca-1006t' || subjectId === 'bba-vac101') {
    return SEM1_MOCKS['bca-1006t'] ?? null;
  }
  if (subjectId === 'bca-2006t' || subjectId === 'bba-vac201') {
    return INDIAN_CONSTITUTION_MCQS;
  }
  return null;
}

export function getExamFormatBadge(format: ExamFormat): string {
  if (format === 'objective-mcq') return 'Objective OMR · MCQ';
  if (format === 'practical-project') return 'Practical / Project';
  return 'Theory · 75M Ext';
}
