import Dexie, { type Table } from 'dexie';
import { defaultSettings, habitSchema, journalEntrySchema, settingsSchema, snapshotSchema, uid, weightEntrySchema, workoutPlanSchema, workoutSessionSchema, type AppSettings, type Habit, type HabitEntry, type JournalEntry, type Snapshot, type WeightEntry, type WorkoutPlan, type WorkoutSession } from '../models/data';
import type { StorageRepository } from './storage';
class DelTrackDB extends Dexie {
  habits!: Table<Habit>; habitEntries!: Table<HabitEntry>; plans!: Table<WorkoutPlan>; sessions!: Table<WorkoutSession>; activeSessions!: Table<WorkoutSession>; journal!: Table<JournalEntry>; weights!: Table<WeightEntry>; settings!: Table<AppSettings>;
  constructor() {
    super('DelTrack');
    this.version(1).stores({ habits: 'id,startDate', habitEntries: 'id,&[habitId+date],date,habitId', plans: 'id', sessions: 'id,date', activeSessions: 'id', journal: 'id,date', weights: 'id,date', settings: 'id' });
  }
}
export class DexieRepository implements StorageRepository {
  private db: DelTrackDB;
  constructor() { this.db = new DelTrackDB(); }
  async read(): Promise<Snapshot> {
    const [habits, habitEntries, plans, sessions, activeSessions, journal, weights, settings] = await Promise.all([this.db.habits.toArray(), this.db.habitEntries.toArray(), this.db.plans.toArray(), this.db.sessions.toArray(), this.db.activeSessions.toArray(), this.db.journal.toArray(), this.db.weights.toArray(), this.db.settings.get('settings')]);
    return { habits, habitEntries, plans, sessions, activeSessions, journal, weights, settings: settings ?? defaultSettings() };
  }
  async saveHabit(h: Habit) { await this.db.habits.put(habitSchema.parse(h)); }
  async deleteHabit(id: string) { await this.db.transaction('rw', [this.db.habits, this.db.habitEntries], async () => { await this.db.habitEntries.where('habitId').equals(id).delete(); await this.db.habits.delete(id); }); }
  async toggleHabit(habitId: string, date: string) {
    await this.db.transaction('rw', this.db.habitEntries, async () => {
      const old = await this.db.habitEntries.where('[habitId+date]').equals([habitId, date]).first();
      await this.db.habitEntries.put({ id: old?.id ?? uid(), habitId, date, completed: !old?.completed });
    });
  }
  async savePlan(p: WorkoutPlan) { await this.db.plans.put(workoutPlanSchema.parse(p)); }
  async deletePlan(id: string) { await this.db.plans.delete(id); }
  async saveActive(s: WorkoutSession) {
    const valid = workoutSessionSchema.parse(s);
    await this.db.transaction('rw', this.db.activeSessions, async () => { await this.db.activeSessions.clear(); await this.db.activeSessions.put(valid); });
  }
  async finishSession(s: WorkoutSession) {
    const valid = workoutSessionSchema.parse({ ...s, finishedAt: new Date().toISOString() });
    await this.db.transaction('rw', [this.db.sessions, this.db.activeSessions], async () => { await this.db.sessions.put(valid); await this.db.activeSessions.delete(s.id); });
  }
  async saveJournal(e: JournalEntry) { await this.db.journal.put(journalEntrySchema.parse(e)); }
  async deleteJournal(id: string) { await this.db.journal.delete(id); }
  async saveWeight(e: WeightEntry) { await this.db.weights.put(weightEntrySchema.parse(e)); }
  async deleteWeight(id: string) { await this.db.weights.delete(id); }
  async saveSettings(s: AppSettings) { await this.db.settings.put(settingsSchema.parse(s)); }
  async replace(data: Snapshot) {
    const valid = snapshotSchema.parse(data);
    await this.db.transaction('rw', this.db.tables, async () => {
      for (const table of this.db.tables) await table.clear();
      await Promise.all([this.db.habits.bulkPut(valid.habits), this.db.habitEntries.bulkPut(valid.habitEntries), this.db.plans.bulkPut(valid.plans), this.db.sessions.bulkPut(valid.sessions), this.db.activeSessions.bulkPut(valid.activeSessions), this.db.journal.bulkPut(valid.journal), this.db.weights.bulkPut(valid.weights), this.db.settings.put(valid.settings)]);
    });
  }
}
