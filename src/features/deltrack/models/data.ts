import { z } from 'zod';

export const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const parseDate = (date: string) => new Date(`${date}T12:00:00`);
export const polishDate = (date: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) => parseDate(date).toLocaleDateString('pl-PL', options);
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => !Number.isNaN(parseDate(value).getTime()) && localDate(parseDate(value)) === value, 'Niepoprawna data');
const id = z.string().min(1);
const name = z.string().trim().min(1).max(200);
export const habitSchema = z.object({ id, name, icon: z.string(), color: z.enum(['purple', 'green', 'blue', 'orange', 'pink']), schedule: z.enum(['daily', 'weekly', 'once']), weekdays: z.array(z.number().int().min(0).max(6)), startDate: dateSchema, archived: z.boolean() });
export const habitEntrySchema = z.object({ id, habitId: id, date: dateSchema, completed: z.boolean() });
export const planExerciseSchema = z.object({ id, name, sets: z.number().int().min(1).max(50), reps: z.number().int().min(1).max(1000) });
export const workoutPlanSchema = z.object({ id, name, rawText: z.string(), exercises: z.array(planExerciseSchema).min(1) });
export const exerciseSetSchema = z.object({ id, weight: z.number().finite().min(0).max(2000), reps: z.number().int().min(0).max(1000), completed: z.boolean() });
export const workoutSessionSchema = z.object({ id, planId: z.string(), planName: name, date: dateSchema, startedAt: z.string().datetime(), finishedAt: z.string().datetime().nullable(), exercises: z.array(z.object({ id, name, sets: z.array(exerciseSetSchema) })) });
export const journalEntrySchema = z.object({ id, date: dateSchema, category: name, description: name.max(20000), rawText: z.string(), kcal: z.number().finite().nonnegative().nullable(), protein: z.number().finite().nonnegative().nullable(), fat: z.number().finite().nonnegative().nullable(), carbs: z.number().finite().nonnegative().nullable() });
export const weightEntrySchema = z.object({ id, date: dateSchema, value: z.number().finite().positive().max(1000), note: z.string() });
export const reminderSchema = z.object({ id, name, time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), weekdays: z.array(z.number().int().min(0).max(6)).min(1), enabled: z.boolean() });
export const settingsSchema = z.object({ id: z.literal('settings'), weightStep: z.number().positive().max(100), showWorkout: z.boolean(), showJournal: z.boolean(), showWeight: z.boolean(), reminders: z.array(reminderSchema) });
export const snapshotSchema = z.object({ habits: z.array(habitSchema), habitEntries: z.array(habitEntrySchema), plans: z.array(workoutPlanSchema), sessions: z.array(workoutSessionSchema), activeSessions: z.array(workoutSessionSchema).max(1), journal: z.array(journalEntrySchema), weights: z.array(weightEntrySchema), settings: settingsSchema });
export const backupSchema = z.object({ app: z.literal('DelTrack'), schemaVersion: z.literal(1), exportedAt: z.string().datetime(), data: snapshotSchema });
export type Habit = z.infer<typeof habitSchema>;
export type HabitEntry = z.infer<typeof habitEntrySchema>;
export type PlanExercise = z.infer<typeof planExerciseSchema>;
export type WorkoutPlan = z.infer<typeof workoutPlanSchema>;
export type ExerciseSet = z.infer<typeof exerciseSetSchema>;
export type WorkoutSession = z.infer<typeof workoutSessionSchema>;
export type JournalEntry = z.infer<typeof journalEntrySchema>;
export type WeightEntry = z.infer<typeof weightEntrySchema>;
export type AppSettings = z.infer<typeof settingsSchema>;
export type Snapshot = z.infer<typeof snapshotSchema>;
export type Backup = z.infer<typeof backupSchema>;
export type Reminder = z.infer<typeof reminderSchema>;
export const defaultSettings = (): AppSettings => ({ id: 'settings', weightStep: 2.5, showWorkout: true, showJournal: true, showWeight: true, reminders: [] });
export const uid = () => crypto.randomUUID();
export function isScheduled(habit: Habit, date: string) {
  if (habit.archived || date < habit.startDate) return false;
  if (habit.schedule === 'once') return date === habit.startDate;
  return habit.schedule === 'daily' || habit.weekdays.includes(parseDate(date).getDay());
}
export function validateBackup(value: unknown): Backup {
  const backup = backupSchema.parse(value);
  const data = backup.data;
  for (const records of [data.habits, data.habitEntries, data.plans, data.sessions, data.activeSessions, data.journal, data.weights, data.settings.reminders]) {
    if (new Set(records.map(r => r.id)).size !== records.length) throw new Error('Powtórzone identyfikatory w kopii.');
  }
  const habitIds = new Set(data.habits.map(h => h.id));
  const keys = data.habitEntries.map(e => `${e.habitId}:${e.date}`);
  if (new Set(keys).size !== keys.length || data.habitEntries.some(e => !habitIds.has(e.habitId))) throw new Error('Niepoprawne powiązania nawyków.');
  if (data.sessions.some(s => !s.finishedAt) || data.activeSessions.some(s => s.finishedAt)) throw new Error('Niepoprawny stan treningu.');
  for (const p of data.plans) if (new Set(p.exercises.map(e => e.id)).size !== p.exercises.length) throw new Error('Powtórzone ćwiczenia.');
  for (const s of [...data.sessions, ...data.activeSessions]) {
    const ids = [...s.exercises.map(e => e.id), ...s.exercises.flatMap(e => e.sets.map(set => set.id))];
    if (new Set(ids).size !== ids.length) throw new Error('Powtórzone serie lub ćwiczenia.');
  }
  return backup;
}
