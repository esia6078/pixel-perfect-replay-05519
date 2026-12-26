import type { AppSettings, Habit, JournalEntry, Snapshot, WeightEntry, WorkoutPlan, WorkoutSession } from '../models/data';
export interface StorageRepository {
  read(): Promise<Snapshot>;
  saveHabit(habit: Habit): Promise<void>;
  deleteHabit(id: string): Promise<void>;
  toggleHabit(habitId: string, date: string): Promise<void>;
  savePlan(plan: WorkoutPlan): Promise<void>;
  deletePlan(id: string): Promise<void>;
  saveActive(session: WorkoutSession): Promise<void>;
  finishSession(session: WorkoutSession): Promise<void>;
  saveJournal(entry: JournalEntry): Promise<void>;
  deleteJournal(id: string): Promise<void>;
  saveWeight(entry: WeightEntry): Promise<void>;
  deleteWeight(id: string): Promise<void>;
  saveSettings(settings: AppSettings): Promise<void>;
  replace(data: Snapshot): Promise<void>;
}
