import type { SubjectItem } from '../data/syllabus';

const RECENT_SEARCH_KEY = 'resence_recent_searches_v1';

const STOP_WORDS = new Set([
  'and',
  'for',
  'of',
  'in',
  'to',
  'with',
  'using',
  'the',
  'on',
  'a',
  'an',
  'i',
  'ii',
  'iii',
  'iv',
]);

/**
 * Curated academic abbreviations, common student shorthand, and Hinglish/topic keywords.
 */
const SUBJECT_ALIASES: Record<string, string[]> = {
  'bca-1001t': ['mfcs', 'mfcs1', 'maths', 'math', 'discrete', 'matrices', 'calculus', 'probability', 'statistics'],
  'bca-1002t': ['ca', 'coa', 'comp arch', 'architecture', 'digital logic', 'gates', 'flip flop', 'cpu', 'memory'],
  'bca-1003t': ['iks', 'indian knowledge', 'vedas', 'vedic', 'arthashastra', 'ayurveda', 'sushruta', 'panini'],
  'bca-1004t': ['pst', 'c', 'c programming', 'c language', 'flowchart', 'algorithm', 'loops', 'arrays', 'recursion'],
  'bca-1005t': ['eng', 'english', 'aec', 'communication', 'grammar', 'comprehension'],
  'bca-1006t': ['evs', 'env', 'environment', 'sustainability', 'ecology', 'biodiversity', 'pollution', 'mcq'],
  'bca-2001t': ['mfcs2', 'mfcs', 'maths 2', 'math', 'graph theory', 'linear algebra', 'eigen', 'numerical'],
  'bca-2002t': ['ds', 'dsa', 'data structure', 'linked list', 'stack', 'queue', 'tree', 'bst', 'avl', 'graph', 'sorting'],
  'bca-2003t': ['os', 'operating system', 'cpu scheduling', 'deadlock', 'paging', 'semaphore', 'virtual memory'],
  'bca-2004t': ['oop', 'oops', 'java', 'object oriented', 'inheritance', 'polymorphism', 'multithreading', 'exception'],
  'bca-2005t': ['wt', 'web', 'web tech', 'html', 'css', 'javascript', 'js', 'dom', 'xml', 'php'],
  'bca-2006t': ['ic', 'constitution', 'indian constitution', 'fundamental rights', 'dpsp', 'parliament', 'mcq'],
  'bca-3001t': ['ps', 'p&s', 'stats', 'statistics', 'probability', 'bayes', 'normal distribution', 'poisson', 'binomial', 'anova'],
  'bca-3002t': ['dbms', 'rdbms', 'sql', 'database', 'normalization', 'normalisation', 'bcnf', 'acid', 'er diagram', '2pl', 'joins'],
  'bca-3003t': ['se', 'software', 'sdlc', 'agile', 'scrum', 'cocomo', 'dfd', 'srs', 'testing', 'waterfall'],
  'bca-3004t': ['fe', 'feature', 'feature engineering', 'encoding', 'scaling', 'pca', 'imputation'],
  'bca-3005t': ['bda', 'excel', 'spreadsheet', 'pivot', 'vlookup', 'xlookup', 'analytics'],
  'bca-3006t': ['wp1', 'wp', 'web programming', 'fullstack', 'full stack', 'react', 'node', 'express'],
  'bca-3007t': ['py', 'python', 'pandas', 'numpy', 'matplotlib', 'oops', 'file handling'],
  'bca-3008c': ['dm', 'disaster', 'ndma', 'ndrf', 'earthquake', 'flood', 'viva'],
  'bca-4001t': ['ese', 'entrepreneurship', 'startup', 'bmc', 'lean', 'pitch'],
  'bca-4002t': ['cn', 'networks', 'networking', 'osi', 'tcp', 'ip', 'udp', 'routing', 'subnetting', 'dns', 'http'],
  'bca-4003t': ['daa', 'algorithms', 'algo', 'dynamic programming', 'greedy', 'np', 'dijkstra', 'kruskal', 'backtracking'],
  'bca-4004t': ['ai', 'artificial intelligence', 'a*', 'bfs', 'dfs', 'minimax', 'prolog', 'heuristic'],
  'bca-4005t': ['iml', 'ml', 'machine learning', 'regression', 'svm', 'knn', 'decision tree', 'kmeans'],
  'bca-4006t': ['dv', 'viz', 'visualization', 'tableau', 'power bi', 'charts', 'dashboard'],
  'bca-4007t': ['wp2', 'wp', 'mern', 'rest api', 'jwt', 'mongodb', 'nextjs'],
  'bca-4008t': ['dti', 'design thinking', 'empathize', 'prototype', 'innovation'],
  'bca-5001t': ['nn', 'ann', 'neural', 'backpropagation', 'perceptron', 'deep learning'],
  'bca-5002t': ['dip', 'image processing', 'histogram', 'fourier', 'canny', 'convolution'],
  'bca-5003t': ['nlp', 'natural language', 'tokenization', 'tf-idf', 'bert', 'transformer'],
  'bca-5004t': ['ids', 'ds', 'data science', 'eda', 'hypothesis', 'wrangling'],
  'bca-5005t': ['tsa', 'time series', 'arima', 'sarima', 'forecasting', 'stationarity'],
  'bca-5006t': ['ml', 'machine learning', 'random forest', 'xgboost', 'ensemble', 'gradient boosting'],
  'bca-5007t': ['qt', 'quantitative', 'lpp', 'simplex', 'transportation', 'assignment'],
  'bca-6001t': ['genai', 'gen ai', 'llm', 'gpt', 'diffusion', 'rag', 'prompt'],
  'bca-6002t': ['dlcv', 'cv', 'computer vision', 'cnn', 'yolo', 'resnet', 'unet'],
  'bca-6003t': ['pa', 'predictive', 'logistic', 'roc', 'auc', 'churn'],
  'bca-6004t': ['bda', 'big data', 'hadoop', 'hdfs', 'mapreduce', 'spark', 'hive'],
  'bca-6005t': ['eda', 'exploratory', 'outlier', 'correlation', 'seaborn'],
  'bca-6007p': ['ss', 'soft skills', 'interview', 'gd', 'resume', 'presentation'],
  'bca-7002t': ['xai', 'explainable', 'shap', 'lime', 'gradcam'],
  'bca-7004t': ['sna', 'social network', 'centrality', 'pagerank', 'community'],
  'bca-7007t': ['bi', 'business intelligence', 'olap', 'star schema', 'kpi'],
  'bca-7008t': ['dmw', 'data mining', 'apriori', 'warehousing', 'etl'],
  'bca-7012t': ['rm', 'research', 'research methodology', 'anova', 'hypothesis', 'citation'],
  'bca-8002t': ['arvr', 'ar', 'vr', 'augmented', 'virtual reality', 'unity'],
  'bca-8005t': ['cc', 'cloud', 'aws', 'docker', 'kubernetes', 'iaas', 'paas', 'saas'],
  'bca-8006t': ['dsp', 'security', 'privacy', 'gdpr', 'encryption', 'differential privacy'],
  'bba-cc101': ['ppm', 'pom', 'management', 'fayol', 'taylor', 'maslow', 'herzberg', 'posdcorb'],
  'bba-aec101': ['bc', 'bc1', 'business communication', '7 cs', 'barriers'],
  'bba-cc102': ['fa', 'accounting', 'financial accounting', 'journal', 'ledger', 'balance sheet', 'depreciation'],
  'bba-cc103': ['bs', 'bsl', 'statistics', 'logic', 'correlation', 'regression', 'index'],
  'bba-mde101': ['iks', 'indian knowledge', 'vedic', 'arthashastra'],
  'bba-vac101': ['evs', 'environment', 'esg', 'sdg', 'sustainability', 'mcq'],
  'bba-cc201': ['ob', 'hbo', 'organisational behaviour', 'organizational behavior', 'tuckman', 'lewin', 'motivation'],
  'bba-cc202': ['mm', 'marketing', '4ps', 'stp', 'plc', 'bcg'],
  'bba-cc203': ['be', 'economics', 'elasticity', 'monopoly', 'oligopoly', 'indifference'],
  'bba-sec201': ['et', 'emerging tech', 'ai', 'blockchain', 'iot', 'cloud'],
  'bba-vac201': ['ic', 'constitution', 'indian constitution', 'gst council', 'federalism', 'mcq'],
  'bba-cc301': ['ma', 'costing', 'management accounting', 'bep', 'break even', 'variance', 'budget'],
  'bba-cc302': ['law', 'business law', 'contract act', 'companies act', 'cpa', 'csr', 'ipr'],
  'bba-cc303': ['hrm', 'hr', 'human resource', 'recruitment', 'appraisal'],
  'bba-sec301': ['mis', 'erp', 'dss', 'tps', 'sdlc', 'information system'],
  'bba-cc401': ['ese', 'entrepreneurship', 'startup', 'bmc'],
  'bba-cc402': ['om', 'operations', 'eoq', 'tqm', 'six sigma', 'lean', 'jit'],
  'bba-cc403': ['fm', 'finance', 'npv', 'irr', 'wacc', 'capital budgeting', 'working capital'],
  'bba-cc404': ['brm', 'research', 'sampling', 'chi square', 'anova', 'hypothesis'],
  'bba-sec401': ['esp', 'enterprise', 'erp', 'crm', 'scm', 'saas'],
  'bba-cc501': ['sm', 'strategy', 'strategic', 'swot', 'porter', 'bcg', 'balanced scorecard'],
  'bba-cc502': ['scm', 'logistics', 'supply chain', 'bullwhip', '3pl', 'rfid'],
  'bba-cc601': ['pm', 'project management', 'pert', 'cpm', 'critical path', 'evm'],
  'bba-cc602': ['tax', 'taxation', 'gst', 'tds', 'itc', 'income tax'],
  'bba-sec601': ['cg', 'corporate governance', 'sebi', 'csr', 'board', 'agency theory'],
};

function compact(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeWords(str: string): string {
  return str
    .toLowerCase()
    .replace(/normalisation/g, 'normalization')
    .replace(/visualisation/g, 'visualization')
    .replace(/organisation/g, 'organization')
    .replace(/behaviour/g, 'behavior')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeInitials(title: string): string[] {
  const words = normalizeWords(title)
    .split(' ')
    .filter((w) => w && !STOP_WORDS.has(w));
  if (words.length < 2) return [];
  const full = words.map((w) => w[0]).join('');
  const noTrailingRoman = words
    .filter((w) => !/^[1-8]$/.test(w))
    .map((w) => w[0])
    .join('');
  return Array.from(new Set([full, noTrailingRoman].filter((x) => x.length >= 2)));
}

/**
 * Bounded Levenshtein distance for short student typos (e.g. "databse", "algoritm").
 */
function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 2) return 3;
  const dp: number[] = Array.from({ length: lb + 1 }, (_, j) => j);
  for (let i = 1; i <= la; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= lb; j++) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[lb];
}

export interface SearchMatch {
  subject: SubjectItem;
  score: number;
  matchedBy?: string;
}

export function searchSubjects(subjects: SubjectItem[], rawQuery: string): SearchMatch[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  const qNorm = normalizeWords(trimmed);
  const qCompact = compact(trimmed);
  const qTokens = qNorm.split(' ').filter(Boolean);

  const scored: SearchMatch[] = [];

  for (const s of subjects) {
    const codeNorm = normalizeWords(s.code);
    const codeCompact = compact(s.code);
    const practCompact = s.practicalCode ? compact(s.practicalCode) : '';
    const titleNorm = normalizeWords(s.title);
    const titleCompact = compact(s.title);
    const unitText = normalizeWords(
      s.unitNotes.map((u) => `${u.unit} ${u.topics}`).join(' ') +
        ' ' +
        s.expectedQuestions.join(' ')
    );
    const aliases = [
      ...(SUBJECT_ALIASES[s.id] ?? []),
      ...computeInitials(s.title),
    ];

    let score = 0;
    let matchedBy: string | undefined;

    // 1. Exact code match without spaces/hyphens (e.g. BCA3002T -> BCA 3002T)
    if (qCompact && (codeCompact === qCompact || practCompact === qCompact)) {
      score += 120;
      matchedBy = 'Code match';
    } else if (qCompact.length >= 2 && (codeCompact.includes(qCompact) || practCompact.includes(qCompact))) {
      score += 85;
      matchedBy = 'Code match';
    }

    // 2. Exact acronym / alias match (e.g. DBMS, SE, OS, CN, IKS, EVS, PS)
    for (const alias of aliases) {
      const aNorm = normalizeWords(alias);
      const aComp = compact(alias);
      if (qNorm === aNorm || (qCompact.length >= 2 && qCompact === aComp)) {
        score += 110;
        matchedBy = matchedBy || `Alias · ${alias.toUpperCase()}`;
        break;
      }
      if (qCompact.length >= 2 && (aComp.startsWith(qCompact) || (qCompact.length >= 3 && aComp.includes(qCompact)))) {
        score += 65;
        matchedBy = matchedBy || `Topic · ${alias}`;
      }
    }

    // 3. Direct title or courseType match
    if (qNorm && titleNorm === qNorm) {
      score += 130;
    } else if (qNorm && (titleNorm.includes(qNorm) || titleCompact.includes(qCompact))) {
      score += 90;
    } else if (qNorm && normalizeWords(s.courseType).includes(qNorm)) {
      score += 55;
    }

    // 4. Unit notes & expected questions keyword match
    if (qNorm.length >= 3 && unitText.includes(qNorm)) {
      score += 48;
      matchedBy = matchedBy || 'Syllabus topic';
    }

    // 5. Multi-word token matching (all query tokens appear across title/code/aliases/units)
    if (score === 0 && qTokens.length > 0) {
      const haystackWords = Array.from(
        new Set(
          `${codeNorm} ${titleNorm} ${aliases.map(normalizeWords).join(' ')} ${unitText}`
            .split(' ')
            .filter(Boolean)
        )
      );
      let hits = 0;
      let fuzzyHits = 0;

      for (const tok of qTokens) {
        if (haystackWords.some((w) => w.includes(tok) || (tok.length >= 2 && compact(w) === tok))) {
          hits += 1;
        } else if (tok.length >= 4) {
          const maxEdits = tok.length >= 7 ? 2 : 1;
          if (haystackWords.some((w) => w.length >= 4 && editDistance(tok, w) <= maxEdits)) {
            fuzzyHits += 1;
          }
        }
      }

      if (hits === qTokens.length) {
        score += 45 + hits * 8;
        matchedBy = matchedBy || 'Keyword match';
      } else if (hits + fuzzyHits === qTokens.length && fuzzyHits > 0) {
        score += 28 + hits * 6;
        matchedBy = matchedBy || 'Closest spelling';
      }
    }

    // 6. Single-word typo fallback (e.g. "databse", "algoritm", "operatng")
    if (score === 0 && qTokens.length === 1 && qTokens[0].length >= 4) {
      const tok = qTokens[0];
      const maxEdits = tok.length >= 7 ? 2 : 1;
      const titleWords = `${titleNorm} ${aliases.map(normalizeWords).join(' ')}`
        .split(' ')
        .filter((w) => w.length >= 4);
      if (titleWords.some((w) => editDistance(tok, w) <= maxEdits)) {
        score += 30;
        matchedBy = 'Closest spelling';
      }
    }

    if (score > 0) {
      scored.push({ subject: s, score, matchedBy });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.subject.semester - b.subject.semester;
  });

  return scored;
}

export function getRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(query: string): string[] {
  const clean = query.trim().slice(0, 48);
  if (clean.length < 2 || typeof window === 'undefined') return getRecentSearches();
  const prev = getRecentSearches();
  const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
  try {
    window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage limit
  }
  return next;
}

export function clearRecentSearches(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RECENT_SEARCH_KEY);
  } catch {
    // Ignore
  }
}

export function restoreRecentSearches(items: string[]): string[] {
  const clean = items.filter((x) => typeof x === 'string' && x.trim().length >= 2).slice(0, 6);
  if (typeof window === 'undefined') return clean;
  try {
    window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(clean));
  } catch {
    // Ignore
  }
  return clean;
}
