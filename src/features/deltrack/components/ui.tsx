import type { ReactNode } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ArrowUpRight, type LucideIcon } from 'lucide-react';
export function Modal({ title, description = 'Zmiany zapisują się wyłącznie na tym urządzeniu.', children, close }: { title: string; description?: string; children: ReactNode; close: () => void }) {
  return <Dialog open onOpenChange={open => { if (!open) close(); }}><DialogContent className="app-dialog"><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription>{children}</DialogContent></Dialog>;
}
export function Picker({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="field"><span>{label}</span><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="select-control"><SelectValue placeholder="Wybierz" /></SelectTrigger><SelectContent>{options.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent></Select></label>;
}
export function SectionTitle({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }) {
  return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action && <button className="text-btn" onClick={onAction}>{action}<Plus size={16} /></button>}</div>;
}
export function Empty({ icon: Icon, title, text, action, onAction }: { icon: LucideIcon; title: string; text: string; action?: string; onAction?: () => void }) {
  return <div className="empty"><div className="empty-icon"><Icon size={25} strokeWidth={1.5} /></div><h3>{title}</h3><p>{text}</p>{action && <button className="btn subtle" onClick={onAction}>{action}<ArrowUpRight size={16} /></button>}</div>;
}
export function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="field"><span>{label}</span>{children}</label>; }
export const weekdays = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'];
export function DayPicker({ value, change }: { value: number[]; change: (value: number[]) => void }) { return <div className="day-picker">{[1, 2, 3, 4, 5, 6, 0].map(day => <button key={day} type="button" aria-pressed={value.includes(day)} className={value.includes(day) ? 'selected' : ''} onClick={() => change(value.includes(day) ? value.filter(d => d !== day) : [...value, day])}>{weekdays[day]}</button>)}</div>; }
