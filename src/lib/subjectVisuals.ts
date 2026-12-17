import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Briefcase,
  Calculator,
  CircuitBoard,
  Code2,
  Cpu,
  Database,
  Globe,
  Leaf,
} from 'lucide-react';
import type { SubjectItem } from '../data/syllabus';

export type SubjectAccent = 'sky' | 'mint' | 'blush' | 'butter' | 'lavender' | 'peach';

export interface SubjectVisual {
  accent: SubjectAccent;
  icon: LucideIcon;
  categoryLabel: string;
}

export function getSubjectVisual(subject: Pick<SubjectItem, 'code' | 'title'>): SubjectVisual {
  const text = `${subject.code} ${subject.title}`.toLowerCase();

  if (/\b(ai|ml|machine learning|deep learning|neural|nlp|vision|generative|llm|robotics|intelligence)\b/.test(text)) {
    return { accent: 'blush', icon: CircuitBoard, categoryLabel: 'AI & ML' };
  }
  if (/\b(math|mathematical|stat|statistics|numeric|discrete|optimization|linear|quantitative|operations research)\b/.test(text)) {
    return { accent: 'lavender', icon: Calculator, categoryLabel: 'Quant & Math' };
  }
  if (/\b(dbms|database|sql|data warehouse|big data|data mining|analytics|data science|visualization|hadoop)\b/.test(text)) {
    return { accent: 'mint', icon: Database, categoryLabel: 'Data & DB' };
  }
  if (/\b(environment|evs|sustainability|disaster|green|ecology)\b/.test(text)) {
    return { accent: 'mint', icon: Leaf, categoryLabel: 'Sustainability' };
  }
  if (/(?:^|\W)(?:c\+\+|program(?:ming)?|problem solving|c|java|python|data structure|algorithm|software|compiler|automata|oop|testing|project)(?=\W|$)/.test(text)) {
    return { accent: 'sky', icon: Code2, categoryLabel: 'Core CS & Code' };
  }
  if (/\b(network|web|cloud|cyber|security|iot|internet|blockchain|devops|distributed|mobile|android)\b/.test(text)) {
    return { accent: 'sky', icon: Globe, categoryLabel: 'Web & Systems' };
  }
  if (/\b(architecture|operating system|os\b|microprocessor|embedded|digital|hardware|graphics)\b/.test(text)) {
    return { accent: 'peach', icon: Cpu, categoryLabel: 'Hardware & OS' };
  }
  if (/\b(management|accounting|finance|financial|marketing|human resource|hr|economics|business|commerce|supply|banking|tax|law|audit|entrepreneur|strategy|retail|international)\b/.test(text)) {
    return { accent: 'butter', icon: Briefcase, categoryLabel: 'Business & Mgmt' };
  }
  return { accent: 'peach', icon: BookOpen, categoryLabel: 'Foundation' };
}
