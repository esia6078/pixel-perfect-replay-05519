import { localDate, uid, type PlanExercise } from '../models/data';
export type DraftExercise = Omit<PlanExercise, 'sets' | 'reps'> & { sets: number | null; reps: number | null; needsReview: boolean };
export interface ImportService {
  parsePlan(text: string): { name: string; exercises: DraftExercise[]; rawText: string; needsReview: boolean };
  parseNote(text: string): { date: string; description: string; category: string; rawText: string; needsReview: boolean };
}
export class LocalTextParser implements ImportService {
  parsePlan(rawText: string) {
    const lines = rawText.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    let name = '';
    const exercises: DraftExercise[] = [];
    for (const [index, line] of lines.entries()) {
      const match = line.match(/^(.+?)\s+(\d+)\s*[x×]\s*(\d+)\s*$/i);
      if (match) exercises.push({ id: uid(), name: match[1]?.trim() ?? '', sets: Number(match[2]), reps: Number(match[3]), needsReview: false });
      else if (index === 0 && lines.slice(1).some(l => /\d+\s*[x×]\s*\d+/i.test(l))) name = line;
      else exercises.push({ id: uid(), name: line, sets: null, reps: null, needsReview: true });
    }
    return { name, exercises, rawText, needsReview: !name || exercises.some(e => e.needsReview) };
  }
  parseNote(rawText: string) {
    const match = rawText.match(/\b(\d{4}-\d{2}-\d{2})\b|\b(\d{2})\.(\d{2})\.(\d{4})\b/);
    let date = match?.[1] ?? (match ? `${match[4]}-${match[3]}-${match[2]}` : '');
    if (date && localDate(new Date(`${date}T12:00:00`)) !== date) date = '';
    const first = rawText.split('\n')[0]?.toLocaleLowerCase('pl-PL') ?? '';
    const category = /^posiłek\b/.test(first) ? 'Posiłek' : /^sen\b/.test(first) ? 'Sen' : /^samopoczucie\b/.test(first) ? 'Samopoczucie' : '';
    return { date, description: rawText.trim(), category, rawText, needsReview: !date || !category };
  }
}
