import { BBA_SEMESTERS, BBA_SUBJECTS } from './bbaSyllabus';
import { SEMESTERS as BCA_SEMESTERS, SUBJECTS as BCA_SUBJECTS } from './syllabus';
import type { DegreeKey } from '../lib/firebase';

export type PaperTypeKey = 'official-pyq' | 'model-paper';

export interface PyqEntry {
  id: string;
  degree: DegreeKey;
  semester: number;
  subjectId: string;
  subjectCode: string;
  subjectTitle: string;
  year: string;
  paperType: PaperTypeKey;
  paperTypeLabel: 'Official PYQ' | 'Model Paper' | 'Question Bank';
  title: string;
  tag: string;
  url?: string;
  verified: boolean;
}

/**
 * Verified Official CCSU NEP Previous Year Question Papers downloaded & inspected locally.
 * Strictly separated from internal Model Papers & Question Banks.
 */
export const VERIFIED_OFFICIAL_PYQS: PyqEntry[] = [
  {
    id: 'pyq-bca1001t-2025',
    degree: 'bca',
    semester: 1,
    subjectId: 'bca-1001t',
    subjectCode: 'BCA 1001T',
    subjectTitle: 'Mathematical Foundation for Computer Science – I',
    year: '2025',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem I Exam Paper (Paper Code 19007) — Dec 2025',
    tag: 'Official CCSU NEP · Dec 2025',
    url: '/resources/pyqs/BCA1001T_Dec2025_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca1002t-2025',
    degree: 'bca',
    semester: 1,
    subjectId: 'bca-1002t',
    subjectCode: 'BCA 1002T',
    subjectTitle: 'Computer Architecture',
    year: '2025',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem I Exam Paper (Paper Code 19008) — Dec 2025',
    tag: 'Official CCSU NEP · Dec 2025',
    url: '/resources/pyqs/BCA1002T_Dec2025_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca1003t-2025',
    degree: 'bca',
    semester: 1,
    subjectId: 'bca-1003t',
    subjectCode: 'BCA 1003T',
    subjectTitle: 'Indian Knowledge System (IKS)',
    year: '2025',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem I Exam Paper (Paper Code 19009) — Dec 2025',
    tag: 'Official CCSU NEP · Dec 2025',
    url: '/resources/pyqs/BCA1003T_Dec2025_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca1004t-2025',
    degree: 'bca',
    semester: 1,
    subjectId: 'bca-1004t',
    subjectCode: 'BCA 1004T',
    subjectTitle: 'Problem Solving Techniques',
    year: '2025',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem I Exam Paper (Paper Code 19010) — Dec 2025',
    tag: 'Official CCSU NEP · Dec 2025',
    url: '/resources/pyqs/BCA1004T_Dec2025_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca1005t-2025',
    degree: 'bca',
    semester: 1,
    subjectId: 'bca-1005t',
    subjectCode: 'BCA 1005T',
    subjectTitle: 'General English – I',
    year: '2025',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem I Exam Paper (Paper Code 19011) — Dec 2025',
    tag: 'Official CCSU NEP · Dec 2025',
    url: '/resources/pyqs/BCA1005T_Dec2025_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca1006t-2024',
    degree: 'bca',
    semester: 1,
    subjectId: 'bca-1006t',
    subjectCode: 'BCA 1006T',
    subjectTitle: 'Environmental Science and Sustainability',
    year: '2024',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU Qualifying Environmental Studies (NP-3440) — Dec 2024',
    tag: 'Official CCSU NEP · Dec 2024',
    url: '/resources/pyqs/BCA1006T_EVS_Dec2024_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca1006t-2023',
    degree: 'bca',
    semester: 1,
    subjectId: 'bca-1006t',
    subjectCode: 'BCA 1006T',
    subjectTitle: 'Environmental Science and Sustainability',
    year: '2023',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU Qualifying Environmental Studies (NP-3440) — Dec 2023',
    tag: 'Official CCSU · Dec 2023',
    url: '/resources/pyqs/BCA1006T_EVS_Dec2023_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca1006t-2022',
    degree: 'bca',
    semester: 1,
    subjectId: 'bca-1006t',
    subjectCode: 'BCA 1006T',
    subjectTitle: 'Environmental Science and Sustainability',
    year: '2022',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU Qualifying Environmental Studies (NP-3440) — Dec 2022',
    tag: 'Official CCSU · Dec 2022',
    url: '/resources/pyqs/BCA1006T_EVS_Dec2022_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca2001t-2026',
    degree: 'bca',
    semester: 2,
    subjectId: 'bca-2001t',
    subjectCode: 'BCA 2001T',
    subjectTitle: 'Mathematical Foundation for Computer Science – II',
    year: '2026',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem II Exam Paper (Paper Code 19032) — May 2026',
    tag: 'Official CCSU NEP · May 2026',
    url: '/resources/pyqs/BCA2001T_May2026_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca2002t-2026',
    degree: 'bca',
    semester: 2,
    subjectId: 'bca-2002t',
    subjectCode: 'BCA 2002T',
    subjectTitle: 'Data Structures',
    year: '2026',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem II Exam Paper (Paper Code 19033) — May 2026',
    tag: 'Official CCSU NEP · May 2026',
    url: '/resources/pyqs/BCA2002T_May2026_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca2004t-2026',
    degree: 'bca',
    semester: 2,
    subjectId: 'bca-2004t',
    subjectCode: 'BCA 2004T',
    subjectTitle: 'Object Oriented Programming Using Java',
    year: '2026',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem II Exam Paper (Paper Code 19035) — May 2026',
    tag: 'Official CCSU NEP · May 2026',
    url: '/resources/pyqs/BCA2004T_May2026_Official_PYQ.pdf',
    verified: true,
  },
  {
    id: 'pyq-bca2005t-2026',
    degree: 'bca',
    semester: 2,
    subjectId: 'bca-2005t',
    subjectCode: 'BCA 2005T',
    subjectTitle: 'Web Technologies',
    year: '2026',
    paperType: 'official-pyq',
    paperTypeLabel: 'Official PYQ',
    title: 'CCSU BCA Sem II Exam Paper (Paper Code 19036) — May 2026',
    tag: 'Official CCSU NEP · May 2026',
    url: '/resources/pyqs/BCA2005T_May2026_Official_PYQ.pdf',
    verified: true,
  },
];

function inferPaperLabel(title: string, tag?: string): 'Model Paper' | 'Question Bank' {
  const combined = `${title} ${tag ?? ''}`.toLowerCase();
  if (combined.includes('question bank') && !combined.includes('model paper')) {
    return 'Question Bank';
  }
  return 'Model Paper';
}

const MODEL_PAPERS: PyqEntry[] = [
  ...BCA_SUBJECTS.flatMap((sub) =>
    (sub.modelPaperDocs ?? []).map((doc, idx) => ({
      id: `bca-${sub.id}-mp-${idx}`,
      degree: 'bca' as DegreeKey,
      semester: sub.semester,
      subjectId: sub.id,
      subjectCode: sub.code,
      subjectTitle: sub.title,
      year: '2026',
      paperType: 'model-paper' as PaperTypeKey,
      paperTypeLabel: inferPaperLabel(doc.title, doc.tag),
      title: doc.title,
      tag: doc.tag ?? 'CCSU NEP Model Paper',
      url: doc.url,
      verified: true,
    }))
  ),
  ...BBA_SUBJECTS.flatMap((sub) =>
    (sub.modelPaperDocs ?? []).map((doc, idx) => ({
      id: `bba-${sub.id}-mp-${idx}`,
      degree: 'bba' as DegreeKey,
      semester: sub.semester,
      subjectId: sub.id,
      subjectCode: sub.code,
      subjectTitle: sub.title,
      year: '2026',
      paperType: 'model-paper' as PaperTypeKey,
      paperTypeLabel: inferPaperLabel(doc.title, doc.tag),
      title: doc.title,
      tag: doc.tag ?? 'CCSU NEP Model Paper',
      url: doc.url,
      verified: true,
    }))
  ),
];

export const ALL_PYQ_ENTRIES: PyqEntry[] = [...VERIFIED_OFFICIAL_PYQS, ...MODEL_PAPERS];

export const OFFICIAL_PYQ_YEARS = ['2026', '2025', '2024', '2023', '2022'];

export function getCatalogSubjects(degree: DegreeKey, semester: number) {
  const list = degree === 'bba' ? BBA_SUBJECTS : BCA_SUBJECTS;
  return semester === 0 ? list : list.filter((s) => s.semester === semester);
}

export function getSemesterMetaList(degree: DegreeKey) {
  return degree === 'bba' ? BBA_SEMESTERS : BCA_SEMESTERS;
}
