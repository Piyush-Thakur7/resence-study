import type { SubjectItem } from '../data/syllabus';
export { getObjectiveMcqCount } from './subjectBadges';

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

export function getExamFormatBadge(format: ExamFormat): string {
  if (format === 'objective-mcq') return 'Objective OMR · MCQ';
  if (format === 'practical-project') return 'Practical / Project';
  return 'Theory · 75M Ext';
}
