import { SEM1_MOCKS, type MockQuestion } from '../data/sem1Mocks';
import { INDIAN_CONSTITUTION_MCQS } from '../data/indianConstitutionMcqs';

export function getObjectiveMockBank(subjectId: string): MockQuestion[] | null {
  if (subjectId === 'bca-1006t' || subjectId === 'bba-vac101') {
    return SEM1_MOCKS['bca-1006t'] ?? null;
  }
  if (subjectId === 'bca-2006t' || subjectId === 'bba-vac201') {
    return INDIAN_CONSTITUTION_MCQS;
  }
  return null;
}
