import { uid, type WorkoutPlan, type WorkoutSession } from '../models/data';
export function startSession(plan: WorkoutPlan, date: string): WorkoutSession {
  return { id: uid(), planId: plan.id, planName: plan.name, date, startedAt: new Date().toISOString(), finishedAt: null, exercises: plan.exercises.map(e => ({ id: uid(), name: e.name, sets: Array.from({ length: e.sets }, () => ({ id: uid(), weight: 0, reps: e.reps, completed: false })) })) };
}
export function exerciseHistory(sessions: WorkoutSession[], name: string) {
  return [...sessions].sort((a, b) => a.date.localeCompare(b.date)).flatMap(s => {
    const sets = s.exercises.filter(e => e.name.toLocaleLowerCase() === name.toLocaleLowerCase()).flatMap(e => e.sets).filter(set => set.completed);
    if (!sets.length) return [];
    return [{ date: s.date, weight: Math.max(...sets.map(set => set.weight)), reps: Math.max(...sets.map(set => set.reps)) }];
  });
}
