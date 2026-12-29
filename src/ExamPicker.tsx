import { useStore } from './store.ts';
export default function ExamPicker({ value, onChange, label = 'Exam' }: { value: string; onChange: (id: string) => void; label?: string }) {
  const { exams } = useStore(), groups = [...new Set(exams.map(e => e.custom ? 'Your exams' : e.group))];
  return <label className="field"><span>{label}</span><select value={value} onChange={e => onChange(e.target.value)}>{groups.map(g => <optgroup key={g} label={g}>{exams.filter(e => (e.custom ? 'Your exams' : e.group) === g).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</optgroup>)}</select></label>;
}
