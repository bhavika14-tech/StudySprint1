import { useState, type ReactNode } from 'react';
import { BarChart3, Bell, BookOpen, CalendarDays, ChevronDown, CircleUserRound, Clock3, LayoutDashboard, MoreHorizontal, Plus, Settings, Timer, X } from 'lucide-react';
import type { AppData, Page } from '@/lib/types';
import { minutesForDates, getRollingSevenDays } from '@/lib/calculations';

const navItems: Array<{ id: Page; label: string; icon: typeof LayoutDashboard; shortLabel: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, shortLabel: 'Home' },
  { id: 'subjects', label: 'Subjects', icon: BookOpen, shortLabel: 'Subjects' },
  { id: 'planner', label: 'Study planner', icon: CalendarDays, shortLabel: 'Planner' },
  { id: 'entry', label: 'Add study entry', icon: Plus, shortLabel: 'Add' },
  { id: 'history', label: 'History', icon: Clock3, shortLabel: 'History' },
  { id: 'analytics', label: 'Goals & analytics', icon: BarChart3, shortLabel: 'Insights' },
  { id: 'alerts', label: 'Smart alerts', icon: Bell, shortLabel: 'Alerts' },
  { id: 'settings', label: 'Settings', icon: Settings, shortLabel: 'Settings' },
];


export function Button({ children, onClick, variant = 'primary', type = 'button', disabled = false, className = '' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; type?: 'button' | 'submit'; disabled?: boolean; className?: string }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`button button-${variant} ${className}`}>{children}</button>;
}

export function Card({ children, className = '', dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  return <section className={`card ${dark ? 'card-dark' : ''} ${className}`}>{children}</section>;
}

export function Badge({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'green' | 'amber' | 'red' | 'muted' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function EmptyState({ icon: Icon = BookOpen, title, message, action }: { icon?: typeof BookOpen; title: string; message: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={22} /></div><h3>{title}</h3><p>{message}</p>{action}</div>;
}

export function Modal({ title, subtitle, children, onClose, width = '520px' }: { title: string; subtitle?: string; children: ReactNode; onClose: () => void; width?: string }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal" style={{ maxWidth: width }}><div className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div>{children}</div></div>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="field"><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}</label>;
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow ?? 'StudySprint'}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

function Sidebar({ page, onNavigate, data }: { page: Page; onNavigate: (page: Page) => void; data: AppData }) {
  const weekMinutes = data.goal ? minutesForDates(data.entries, getRollingSevenDays()) : 0;
  const targetMinutes = (data.goal?.weeklyTargetHours ?? 0) * 60;
  const progress = targetMinutes ? Math.min(100, Math.round((weekMinutes / targetMinutes) * 100)) : 0;
  return <aside className="sidebar"><div className="brand"><div className="brand-mark"><Timer size={20} /></div><span>Study<span>Sprint</span></span></div><div className="sidebar-section-label">Workspace</div><nav className="sidebar-nav">{navItems.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => onNavigate(id)}><Icon size={18} /><span>{label}</span>{id === 'alerts' && <span className="nav-dot" />}</button>)}</nav><div className="sidebar-goal"><div className="goal-top"><span>Last 7 days</span><span>{progress}%</span></div><div className="mini-progress"><span style={{ width: `${progress}%` }} /></div><p>{data.goal ? `${(weekMinutes / 60).toFixed(1)} of ${data.goal.weeklyTargetHours} hours · last 7 days` : 'Set a goal to begin'}</p></div><Button onClick={() => onNavigate('entry')} className="sidebar-cta"><Plus size={16} /> Add study entry</Button><div className="sidebar-profile"><div className="avatar">{data.preferences.studentName.slice(0, 1).toUpperCase() || 'S'}</div><div><strong>{data.preferences.studentName || 'Student'}</strong><span>Focused learner</span></div><ChevronDown size={15} /></div></aside>;
}

export function AppShell({ page, onNavigate, data, children }: { page: Page; onNavigate: (page: Page) => void; data: AppData; children: ReactNode }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const mobileItems = navItems.filter((item) => ['dashboard', 'planner', 'entry', 'analytics'].includes(item.id));
  return <div className={`app-shell theme-${data.settings.theme}`}><Sidebar page={page} onNavigate={onNavigate} data={data} /><main className="main-shell"><header className="mobile-topbar"><div className="brand"><div className="brand-mark"><Timer size={18} /></div><span>Study<span>Sprint</span></span></div><button className="icon-button" onClick={() => onNavigate('settings')}><CircleUserRound size={20} /></button></header><div className="content-shell">{children}</div></main><nav className="mobile-nav">{mobileItems.map(({ id, shortLabel, icon: Icon }) => <button key={id} className={page === id ? 'active' : ''} onClick={() => { setMoreOpen(false); onNavigate(id); }}><Icon size={18} /><span>{shortLabel}</span></button>)}<button className={moreOpen ? 'active' : ''} onClick={() => setMoreOpen((open) => !open)}><MoreHorizontal size={18} /><span>More</span></button>{moreOpen && <div className="mobile-more">{navItems.filter((item) => !mobileItems.some((mobile) => mobile.id === item.id)).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setMoreOpen(false); onNavigate(id); }}><Icon size={17} />{label}</button>)}</div>}</nav></div>;
}
