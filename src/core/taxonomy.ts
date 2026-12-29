export type SubjectId = 'quant' | 'reasoning' | 'english' | 'gk' | 'physics' | 'chemistry' | 'biology' | 'teaching' | 'legal';
export const SUBJECTS: Record<SubjectId, string> = {
  quant: 'Maths', reasoning: 'Reasoning', english: 'English', gk: 'General knowledge', physics: 'Physics', chemistry: 'Chemistry', biology: 'Biology', teaching: 'Teaching', legal: 'Legal',
};
export interface Topic { id: string; name: string; subject: SubjectId }
const t = (subject: SubjectId, list: string): Topic[] => list.split(';').map(s => { const [id, name] = s.trim().split('='); return { id, name, subject }; });
export const TOPICS: Topic[] = [
  ...t('quant', 'percentage=Percentage;profit-loss=Profit, loss & discount;interest=Simple & compound interest;ratio=Ratio, mixture & ages;average=Average;time-work=Time & work, pipes;speed=Speed, distance, boats & trains;number-system=Number system, HCF & LCM;simplification=Simplification & powers;algebra=Algebra & equations;geometry=Geometry & mensuration;trigonometry=Trigonometry & heights;probability=Probability & counting;data=Data interpretation & statistics;calculus=Calculus;vectors=Vectors, matrices & coordinates'),
  ...t('reasoning', 'analogy=Analogy;odd-one=Odd one out;series=Number & letter series;coding=Coding & decoding;blood=Blood relations;direction=Direction sense;syllogism=Syllogism & Venn diagrams;arrangement=Seating, ranking & puzzles;critical=Statements & arguments;math-ops=Symbols, clocks & calendars;figures=Figures & spatial ability'),
  ...t('english', 'synonyms=Synonyms;antonyms=Antonyms;idioms=Idioms & phrases;one-word=One-word substitution;errors=Error spotting & improvement;fill-blanks=Fill in the blanks & cloze;comprehension=Reading comprehension;jumble=Sentence ordering;voice=Voice & narration;spelling=Spelling'),
  ...t('gk', 'history=History;geography=Geography;polity=Polity & constitution;economy=Economy & banking;science=General science;environment=Environment & ecology;culture=Art, culture & religion;sports=Sports;awards=Awards, books & people;defence=Defence & space;current=Current affairs;computer=Computers'),
  ...t('physics', 'mechanics=Mechanics;heat=Heat & thermodynamics;electricity=Electricity & magnetism;optics=Optics, waves & modern physics'),
  ...t('chemistry', 'chem-physical=Physical chemistry;chem-organic=Organic chemistry;chem-inorganic=Inorganic chemistry'),
  ...t('biology', 'bio-cell=Cell biology & biomolecules;bio-human=Human physiology;bio-plant=Plant biology;bio-genetics=Genetics & evolution;bio-diversity=Living world & diversity'),
  ...t('teaching', 'pedagogy=Child development & pedagogy;research=Teaching & research aptitude'),
  ...t('legal', 'legal-reasoning=Legal reasoning'),
];
export const TOPIC_INDEX = new Map(TOPICS.map((x, i) => [x.id, i]));
export const topicName = (id?: string) => TOPICS[TOPIC_INDEX.get(id ?? '') ?? -1]?.name ?? 'Not sorted';
export const subjectOf = (id?: string): SubjectId | undefined => TOPICS[TOPIC_INDEX.get(id ?? '') ?? -1]?.subject;
