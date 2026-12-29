export interface Line { text: string; page: number; col: number; x0: number; y0: number; x1: number; y1: number; /** OCR confidence, 0 to 100 */ conf?: number; /** second-language repeat of the question */ alt?: boolean }
export interface PageInfo { width: number; height: number; cols: number; mid: number }
export interface Box { page: number; x0: number; y0: number; x1: number; y1: number; labelX1?: number }

export interface Question {
  id: string;
  paperId: string;
  num: number;
  text: string;
  context?: string;
  options: string[];
  /** index into options, or null when the paper gives no answer */
  answer: number | null;
  /** value for type-in questions */
  numeric?: number;
  answerFrom?: 'printed' | 'solution' | 'key' | 'colour' | 'user' | 'computed';
  explanation?: string;
  image?: string;
  optionImages?: string[];
  /** the text alone is not enough (figure, underline, broken maths) */
  needsImage?: boolean;
  topic?: string;
  confidence?: number;
  topicFrom?: 'model' | 'user';
  source: 'pyq' | 'fresh';
}
export interface Paper {
  id: string; name: string; examId: string; year: number | null;
  addedAt: number; questionCount: number; answered: number; method: 'text' | 'ocr'; memoryBased?: boolean;
  /** changes when a built-in paper is corrected, so the browser copy gets replaced */
  rev?: string;
}
