import test from 'node:test'; import assert from 'node:assert/strict';
import { findOptions, parseAnswerKey, parsePaper } from '../src/core/parser.ts'; import { buildLines, dropFurniture, META } from '../src/core/lines.ts'; import { fixLabels, markSecondLanguage } from '../src/core/ingest.ts';
const page = { width: 600, height: 800, cols: 1, mid: 300 }, L = (s: string) => s.trim().split('\n').map((text, i) => ({ text: text.trim(), page: 1, col: 0, x0: 40, x1: 300, y0: 20 + i * 5, y1: 24 + i * 5 }));
const parse = (s: string, sheet = false) => parsePaper(L(s), [page], sheet);
test('options on one line', () => assert.deepEqual(findOptions('Capital of India?\n(a) Delhi (b) Mumbai (c) Pune (d) Agra')!.options, ['Delhi', 'Mumbai', 'Pune', 'Agra']));
test('numbered statements are not options', () => { const f = findOptions('Consider:\n1. A\n2. B\n3. C\n4. D\nWhich are correct?\n(a) 1 only\n(b) 2 only\n(c) Both\n(d) None')!; assert.equal(f.options[0], '1 only'); assert.match(f.stem, /Which are correct/); });
test('labels nested inside options', () => assert.equal(findOptions('Match\n1. (i)-(A), (ii)-(B)\n2. (i)-(B), (ii)-(C)\n3. (i)-(C), (ii)-(D)\n4. (i)-(D), (ii)-(A)')!.options[1], '(i)-(B), (ii)-(C)'));
test('OCR reads 1. as I. and drops spaces', () => assert.deepEqual(findOptions('Value?\nI. 6\n2.3\n3. 5\n4.9')!.options, ['6', '3', '5', '9']));
test('printed answers and explanation', () => { const q = parse('Q1. Two plus two?\n(a) 3\n(b) 4\n(c) 5\n(d) 6\nAnswer: (b)\nSol. Add them.\nQ2. One plus one?\n(a) 2\n(b) 3\n(c) 4\n(d) 5\nAns. (a)'); assert.deepEqual(q.map(x => x.answer), [1, 0]); assert.equal(q[0].explanation, 'Add them.'); });
test('response sheet: the candidate\'s choice is never taken as the answer', () => { for (const s of ['Chosen Option : 2', 'Status : Answered', 'Question ID : 441', 'Participant Name', 'Not Attempted and']) assert.ok(META.test(s), s); const q = parse('Q.1 Pick\nAns 1. one\n2. two\n3. three\n4. four', true); assert.equal(q[0].answer, null); assert.equal(q[0].options[0], 'one'); });
test('answer keys in several layouts', () => { for (const k of ['1. (b) 2. (c) 3. (a)', '1-b, 2-c, 3-a', '1 2\n2 3\n3 1', 'Q1 B\nQ2 C\nQ3 A']) assert.deepEqual([...parseAnswerKey(k)], [[1, 1], [2, 2], [3, 0]], k); });
test('answer key at the end of the paper', () => { let s = ''; for (let i = 1; i <= 8; i++) s += `${i}. Question number ${i} here\n(a) w\n(b) x\n(c) y\n(d) z\n`; const q = parse(s + 'Answer Key\n1. (a) 2. (b) 3. (c) 4. (d)\n5. (a) 6. (b) 7. (c) 8. (d)'); assert.deepEqual(q.map(x => x.answer), [0, 1, 2, 3, 0, 1, 2, 3]); });
test('directions apply only to their range', () => { const o = '\n(a) w\n(b) x\n(c) y\n(d) z\n'; const q = parse(`Directions (Qs. 1-2): Choose the opposite word.\nQ1. HOT${o}Q2. BIG${o}Q3. Who wrote it?${o}Q4. Four?${o}Q5. Five?${o}`); assert.match(q[0].context!, /opposite/); assert.match(q[1].context!, /opposite/); assert.equal(q[2].context, undefined); });
test('Hindi question and options', () => { const q = parse('प्रश्न 1. भारत की राजधानी क्या है?\n(a) दिल्ली\n(b) मुंबई\n(c) पुणे\n(d) आगरा\nउत्तर: (a)'); assert.equal(q[0].answer, 0); assert.equal(q[0].options[1], 'मुंबई'); });
test('two columns are read one after the other, two-column options are not', () => {
  const it = (str: string, x: number, y: number) => ({ str, x, y, w: str.length * 5, h: 10 }), a = [], b = [];
  for (let i = 0; i < 16; i++) { a.push(it(`${i % 4 ? '(a) left' : i / 4 + 1 + '. Left question'}`, 40, 50 + i * 20), it(`${i % 4 ? '(a) right' : i / 4 + 5 + '. Right question'}`, 320, 50 + i * 20)); b.push(it(`(a) one`, 40, 50 + i * 20), it('(b) two', 320, 50 + i * 20)); }
  assert.equal(buildLines(a, 1, 600, 800).info.cols, 2); assert.equal(buildLines(b, 1, 600, 800).info.cols, 1);
});
test('misread option labels in a scan are repaired', () => { const l = L('1. राष्ट्रपति कौन थे?\n(a) जवाहरलाल नेहरू\n(0) राजेन्द्र प्रसाद\n(०) महात्मा गांधी\n(d) सरदार पटेल\n2. Pick\n(a) x (b) y (e) z (d) w\n3. Keep (10) of (a) these'); fixLabels(l); assert.equal(l[2].text, '(b) राजेन्द्र प्रसाद'); assert.equal(l[3].text, '(c) महात्मा गांधी'); assert.equal(l[6].text, '(a) x (b) y (c) z (d) w'); assert.equal(l[7].text, '3. Keep (10) of (a) these'); });
test('app-store badge text from page corners is removed', () => { for (const s of ['4. 7 km/h Ad d ad GET Google ITON Play', '4. 7 km/h Addal247) GET Google IT ON Play', '4. 7 km/h Adda247 Gi']) assert.equal(dropFurniture(L(s), [page])[0].text, '4. 7 km/h', s); assert.equal(dropFurniture(L('Add 247 to get the total'), [page])[0].text, 'Add 247 to get the total'); });
test('a run of bracketed lines with one good label is relabelled', () => { const l = L('1. राजधानी?\n(8) मुंबई\n(०) दिल्ली\n(0 कोलकाता\n(d) चेन्नई\n2. प्रथम?\n(a) नेहरू\n(0) प्रसाद\n(0) गांधी\n(d) पटेल'); fixLabels(l); assert.deepEqual(l.map(x => x.text.slice(0, 3)), ['1. ', '(a)', '(b)', '(c)', '(d)', '2. ', '(a)', '(b)', '(c)', '(d)']); });

// Rules added for the IB response sheets and the scanned APSC booklets.
const scan = (rows: [string, number][]) => rows.map(([text, conf], i) => ({ text, page: 1, col: 0, x0: 40, x1: 300, y0: 20 + i * 14, y1: 30 + i * 14, conf }));
const four = (a = 'Red', b = 'Blue', c = 'Green', d = 'Pink'): [string, number][] => [[`(A) ${a}   (B) ${b}`, 92], [`(C) ${c}   (D) ${d}`, 92]];
test('words printed twice in the same place to look bold are read once', () => {
  const it = (str: string, x: number, y: number) => ({ str, x, y, w: str.length * 5, h: 10 });
  assert.equal(buildLines([it('Capital of India', 40, 50), it('Capital of India', 40.4, 50.2)], 1, 600, 800).lines[0].text, 'Capital of India');
});
test('numbering that starts again in each section carries on', () => {
  const o = '\nAns 1. w\n2. x\n3. y\n4. z\n', q = parse(`Section : English\nQ.1 One?${o}Q.2 Two?${o}Q.3 Three?${o}Section : Reasoning\nQ.1 Four?${o}Q.2 Five?${o}`, true);
  assert.deepEqual(q.map(x => x.num), [1, 2, 3, 4, 5]); assert.equal(q[3].section, 'Reasoning'); assert.match(q[4].text, /Five/);
});
test('the state-language repeat of a question is set aside, and a lost number is put back', () => {
  const bad = (): [string, number][] => [['wR Fe FRET Tom ffm sffie office', 30], ['AEs Ode IRS Fe Mas ww oS ofa', 27], ['(A) ER   (B) Sd', 20], ['(C) wife   (D) wor', 25]], rows: [string, number][] = [];
  for (let i = 1; i <= 8; i++) rows.push([`${i === 6 ? '' : i === 7 ? '1. ' : i + '. '}Which colour is number ${i} in this list?`, 94], ...four(), ...bad());
  const l = scan(rows); markSecondLanguage(l); assert.equal(l.filter(x => x.alt).length, 32);
  const q = parsePaper(l, [page], false); assert.deepEqual(q.map(x => x.num), [1, 2, 3, 4, 5, 6, 7, 8]); assert.ok(q.every(x => x.options.join() === 'Red,Blue,Green,Pink'));
});
test('in an (A) to (D) paper a list numbered 1 to 4 stays in the question', () => {
  const rows: [string, number][] = []; for (let i = 1; i <= 17; i++) rows.push([`${i}. Consider the following :`, 94], ['1. First thing', 94], ['2. Second thing', 94], ['3. Third thing', 94], ['4. Fourth thing', 94], ['Select the correct answer using the codes given below.', 94], ...(i === 9 ? [['(A) 1 only', 94], ['(G) 2 only', 94]] as [string, number][] : four('1 only', '2 only', '3 only', '4 only')));
  const q = parsePaper(scan(rows), [{ ...page, height: 4000 }], false); assert.equal(q.length, 17); assert.equal(q[0].options[1], '2 only'); assert.equal(q[0].context, undefined);
  assert.deepEqual(q[8].options, ['A', 'B', 'C', 'D']); assert.ok(q[8].needsImage);
});
test('booklet cover pages are dropped', () => {
  const l = [...L('Do not open this Test Booklet until you are asked to do so\n1. Candidates must read this'), { text: '1. Real question', page: 2, col: 0, x0: 40, x1: 300, y0: 300, y1: 310 }];
  assert.deepEqual(dropFurniture(l, [page, page, page, page]).map(x => x.text), ['1. Real question']);
});
test('real letter options are kept, options printed as pictures are marked', () => {
  const o = (a: string) => `\nAns 1. ${a}\n2. ${a && 'B'}\n3. F\n4. C\n`; const [a, b] = parse(`Q.1 Who sits at the end?${o('E')}Q.2 How long?${o('')}`, true);
  assert.deepEqual(a.options, ['E', 'B', 'F', 'C']); assert.ok(!a.partBlank); assert.ok(b.partBlank);
});
