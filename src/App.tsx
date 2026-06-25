import React, { useState, useCallback } from 'react';
import { Agent, DayKey, MetricKey } from './types';
import { DAYS, METRICS, DEFAULT_GOALS } from './constants';
import { weekTotal, formatCurrency, formatNumber, createEmptyAgent, getGoalColor, getGoalBg, pct } from './utils';

const DEMO_AGENTS: Agent[] = [
  (() => {
    const a = createEmptyAgent('Sarah Mitchell', { ...DEFAULT_GOALS });
    a.days.mon = { dials: 62, contacts: 18, apptSet: 6, apptRan: 5, presentations: 4, apps: 3, faceAmount: 750000, annualPremium: 2800, policies: 2 };
    a.days.tue = { dials: 55, contacts: 14, apptSet: 5, apptRan: 4, presentations: 3, apps: 2, faceAmount: 500000, annualPremium: 1900, policies: 1 };
    a.days.wed = { dials: 70, contacts: 22, apptSet: 8, apptRan: 6, presentations: 5, apps: 4, faceAmount: 1200000, annualPremium: 4200, policies: 3 };
    a.days.thu = { dials: 48, contacts: 12, apptSet: 4, apptRan: 3, presentations: 2, apps: 1, faceAmount: 250000, annualPremium: 950, policies: 1 };
    a.days.fri = { dials: 40, contacts: 10, apptSet: 3, apptRan: 2, presentations: 2, apps: 2, faceAmount: 400000, annualPremium: 1600, policies: 2 };
    a.days.sat = { dials: 0, contacts: 0, apptSet: 0, apptRan: 0, presentations: 0, apps: 0, faceAmount: 0, annualPremium: 0, policies: 0 };
    return a;
  })(),
  (() => {
    const a = createEmptyAgent('James Carter', { ...DEFAULT_GOALS, dials: 40, annualPremium: 1500 });
    a.days.mon = { dials: 38, contacts: 10, apptSet: 3, apptRan: 2, presentations: 2, apps: 1, faceAmount: 300000, annualPremium: 1200, policies: 1 };
    a.days.tue = { dials: 45, contacts: 13, apptSet: 4, apptRan: 3, presentations: 2, apps: 1, faceAmount: 250000, annualPremium: 980, policies: 1 };
    a.days.wed = { dials: 42, contacts: 11, apptSet: 4, apptRan: 4, presentations: 3, apps: 2, faceAmount: 500000, annualPremium: 1800, policies: 2 };
    a.days.thu = { dials: 50, contacts: 15, apptSet: 5, apptRan: 4, presentations: 3, apps: 2, faceAmount: 600000, annualPremium: 2200, policies: 2 };
    a.days.fri = { dials: 35, contacts: 9, apptSet: 2, apptRan: 2, presentations: 1, apps: 1, faceAmount: 200000, annualPremium: 800, policies: 1 };
    a.days.sat = { dials: 0, contacts: 0, apptSet: 0, apptRan: 0, presentations: 0, apps: 0, faceAmount: 0, annualPremium: 0, policies: 0 };
    return a;
  })(),
];

// --- Sub-components ---

function NumberInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState('');

  const start = () => { setRaw(value === 0 ? '' : String(value)); setEditing(true); };
  const commit = () => {
    const n = parseFloat(raw.replace(/[^0-9.]/g, ''));
    onChange(isNaN(n) ? 0 : n);
    setEditing(false);
  };

  return editing ? (
    <input
      autoFocus
      className="w-full bg-blue-50 text-center text-sm focus:outline-none ring-1 ring-blue-400 rounded px-1 py-0.5"
      value={raw}
      onChange={e => setRaw(e.target.value)}
      onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Tab') commit(); if (e.key === 'Escape') setEditing(false); }}
    />
  ) : (
    <div
      onClick={start}
      className="w-full text-center text-sm cursor-pointer hover:bg-blue-50 rounded px-1 py-0.5 transition-colors select-none min-h-[22px]"
    >
      {value === 0 ? <span className="text-gray-300">—</span> : value.toLocaleString()}
    </div>
  );
}

function CurrencyInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState('');

  const start = () => { setRaw(value === 0 ? '' : String(value)); setEditing(true); };
  const commit = () => {
    const n = parseFloat(raw.replace(/[^0-9.]/g, ''));
    onChange(isNaN(n) ? 0 : n);
    setEditing(false);
  };

  return editing ? (
    <input
      autoFocus
      className="w-full bg-blue-50 text-center text-sm focus:outline-none ring-1 ring-blue-400 rounded px-1 py-0.5"
      value={raw}
      onChange={e => setRaw(e.target.value)}
      onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Tab') commit(); if (e.key === 'Escape') setEditing(false); }}
    />
  ) : (
    <div
      onClick={start}
      className="w-full text-center text-sm cursor-pointer hover:bg-blue-50 rounded px-1 py-0.5 transition-colors select-none min-h-[22px]"
    >
      {value === 0 ? <span className="text-gray-300">—</span> : formatCurrency(value)}
    </div>
  );
}

function GoalBar({ actual, goal }: { actual: number; goal: number }) {
  const p = Math.min((actual / goal) * 100, 100);
  const color = actual >= goal ? 'bg-green-500' : actual >= goal * 0.75 ? 'bg-yellow-400' : 'bg-red-400';
  return (
    <div className="flex items-center gap-1.5 mt-1">
      <div className="flex-1 bg-gray-200 rounded-full h-1.5">
        <div className={`${color} h-1.5 rounded-full transition-all`} style={{ width: `${p}%` }} />
      </div>
      <span className="text-[10px] text-gray-500 w-7 text-right">{pct(actual, goal)}%</span>
    </div>
  );
}

function KPICard({ label, value, goal, format }: { label: string; value: number; goal?: number; format: 'number' | 'currency' }) {
  const display = format === 'currency' ? formatCurrency(value) : formatNumber(value);
  const color = goal ? getGoalColor(value, goal) : 'text-gray-800';
  const bg = goal ? getGoalBg(value, goal) : '';
  return (
    <div className={`rounded-xl border border-gray-200 p-4 flex flex-col gap-1 ${bg || 'bg-white'} shadow-sm`}>
      <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</div>
      <div className={`text-2xl font-bold ${color}`}>{display}</div>
      {goal ? <GoalBar actual={value} goal={goal} /> : null}
    </div>
  );
}

interface AgentSheetProps {
  agent: Agent;
  onUpdate: (updated: Agent) => void;
  onDelete: () => void;
}

function AgentSheet({ agent, onUpdate, onDelete }: AgentSheetProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameVal, setNameVal] = useState(agent.name);
  const [showGoals, setShowGoals] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const setCell = useCallback((day: DayKey, metric: MetricKey, value: number) => {
    onUpdate({
      ...agent,
      days: {
        ...agent.days,
        [day]: { ...agent.days[day], [metric]: value },
      },
    });
  }, [agent, onUpdate]);

  const setGoal = (key: keyof Agent['goals'], value: number) => {
    onUpdate({ ...agent, goals: { ...agent.goals, [key]: value } });
  };

  const commitName = () => {
    onUpdate({ ...agent, name: nameVal || agent.name });
    setEditingName(false);
  };

  const totalRow = (key: MetricKey) => weekTotal(agent, key);

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden mb-6">
      {/* Agent Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-400/40 flex items-center justify-center text-white font-bold text-sm">
            {agent.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          {editingName ? (
            <input
              autoFocus
              className="bg-white/20 text-white placeholder-white/60 rounded px-2 py-0.5 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-white/50"
              value={nameVal}
              onChange={e => setNameVal(e.target.value)}
              onBlur={commitName}
              onKeyDown={e => { if (e.key === 'Enter') commitName(); }}
            />
          ) : (
            <h2
              className="text-white text-lg font-semibold cursor-pointer hover:underline"
              onClick={() => setEditingName(true)}
              title="Click to rename"
            >
              {agent.name}
            </h2>
          )}
          <span className="text-blue-200 text-xs">Week of {agent.weekOf}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowGoals(g => !g)}
            className="text-xs text-blue-200 hover:text-white border border-blue-400/40 hover:border-white/60 rounded px-3 py-1 transition-colors"
          >
            {showGoals ? 'Hide Goals' : 'Edit Goals'}
          </button>
          <button
            onClick={() => setCollapsed(c => !c)}
            className="text-xs text-blue-200 hover:text-white border border-blue-400/40 hover:border-white/60 rounded px-3 py-1 transition-colors"
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </button>
          <button
            onClick={onDelete}
            className="text-xs text-red-300 hover:text-red-100 border border-red-400/30 hover:border-red-300 rounded px-3 py-1 transition-colors"
          >
            Remove
          </button>
        </div>
      </div>

      {/* Goals Editor */}
      {showGoals && !collapsed && (
        <div className="bg-blue-50 border-b border-blue-100 px-5 py-3">
          <div className="text-xs font-semibold text-blue-700 mb-2 uppercase tracking-wide">Weekly Goals</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {METRICS.filter(m => m.goalKey).map(m => (
              <label key={m.goalKey} className="flex flex-col gap-0.5">
                <span className="text-[10px] text-blue-600 uppercase tracking-wide">{m.short}</span>
                <input
                  type="number"
                  className="border border-blue-200 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white"
                  value={agent.goals[m.goalKey!]}
                  onChange={e => setGoal(m.goalKey!, parseFloat(e.target.value) || 0)}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* KPI Summary Row */}
      {!collapsed && (
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <KPICard label="Dials" value={totalRow('dials')} goal={agent.goals.dials} format="number" />
          <KPICard label="Apps Submitted" value={totalRow('apps')} goal={agent.goals.apps} format="number" />
          <KPICard label="Annual Premium" value={totalRow('annualPremium')} goal={agent.goals.annualPremium} format="currency" />
          <KPICard label="Policies Issued" value={totalRow('policies')} goal={agent.goals.policies} format="number" />
          <KPICard label="Face Amount" value={totalRow('faceAmount')} format="currency" />
        </div>
      )}

      {/* Daily Spreadsheet */}
      {!collapsed && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-200">
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide w-36 sticky left-0 bg-gray-100 z-10">
                  Metric
                </th>
                <th className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-2 w-8">Goal</th>
                {DAYS.map(d => (
                  <th key={d.key} className="text-xs font-semibold text-gray-600 uppercase tracking-wide px-2 py-2 min-w-[90px]">
                    {d.label.slice(0, 3)}
                  </th>
                ))}
                <th className="text-xs font-semibold text-blue-700 uppercase tracking-wide px-3 py-2 min-w-[100px] bg-blue-50">
                  Week Total
                </th>
              </tr>
            </thead>
            <tbody>
              {METRICS.map((m, i) => {
                const total = totalRow(m.key);
                const goal = m.goalKey ? agent.goals[m.goalKey] : undefined;
                const totalColor = goal ? getGoalColor(total, goal) : 'text-gray-800';
                const totalBg = goal ? getGoalBg(total, goal) : 'bg-blue-50';

                return (
                  <tr key={m.key} className={`border-b border-gray-100 ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                    <td className="px-4 py-1.5 font-medium text-gray-700 text-xs sticky left-0 bg-inherit z-10 whitespace-nowrap">
                      {m.label}
                    </td>
                    <td className="px-2 py-1.5 text-center text-xs text-gray-400">
                      {goal ? (m.format === 'currency' ? formatCurrency(goal) : goal) : '—'}
                    </td>
                    {DAYS.map(d => (
                      <td key={d.key} className="px-1 py-1">
                        {m.format === 'currency' ? (
                          <CurrencyInput
                            value={agent.days[d.key][m.key]}
                            onChange={v => setCell(d.key, m.key, v)}
                          />
                        ) : (
                          <NumberInput
                            value={agent.days[d.key][m.key]}
                            onChange={v => setCell(d.key, m.key, v)}
                          />
                        )}
                      </td>
                    ))}
                    <td className={`px-3 py-1.5 text-center font-semibold ${totalBg} ${totalColor}`}>
                      {m.format === 'currency' ? formatCurrency(total) : (total === 0 ? '—' : total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AddAgentModal({ onAdd, onClose, defaultGoals }: { onAdd: (name: string, goals: Agent['goals']) => void; onClose: () => void; defaultGoals: Agent['goals'] }) {
  const [name, setName] = useState('');
  const [goals, setGoals] = useState({ ...defaultGoals });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim(), goals);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-gray-800 mb-4">Add New Agent</h3>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-1">Agent Name</label>
            <input
              autoFocus
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="e.g. John Smith"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Weekly Goals</div>
            <div className="grid grid-cols-2 gap-3">
              {METRICS.filter(m => m.goalKey).map(m => (
                <label key={m.goalKey} className="flex flex-col gap-0.5">
                  <span className="text-[10px] text-gray-500 uppercase tracking-wide">{m.short}</span>
                  <input
                    type="number"
                    className="border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                    value={goals[m.goalKey!]}
                    onChange={e => setGoals(g => ({ ...g, [m.goalKey!]: parseFloat(e.target.value) || 0 }))}
                  />
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" className="flex-1 bg-blue-700 text-white rounded-lg py-2 text-sm font-semibold hover:bg-blue-800 transition-colors">
              Add Agent
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TeamSummary({ agents }: { agents: Agent[] }) {
  if (agents.length === 0) return null;

  const metric = (key: MetricKey) => agents.reduce((s, a) => s + weekTotal(a, key), 0);
  const goalSum = (gKey: keyof Agent['goals']) => agents.reduce((s, a) => s + a.goals[gKey], 0);

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-200 mb-6 overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-900 to-indigo-700 px-5 py-3">
        <h2 className="text-white font-semibold text-lg">Team Summary — {agents.length} Agent{agents.length !== 1 ? 's' : ''}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-200">
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide w-40 sticky left-0 bg-gray-100">Agent</th>
              {METRICS.map(m => (
                <th key={m.key} className="text-xs font-semibold text-gray-600 uppercase tracking-wide px-3 py-2 min-w-[90px]">{m.short}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {agents.map((agent, i) => (
              <tr key={agent.id} className={`border-b border-gray-100 ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                <td className="px-4 py-2 font-medium text-gray-700 sticky left-0 bg-inherit whitespace-nowrap">{agent.name}</td>
                {METRICS.map(m => {
                  const val = weekTotal(agent, m.key);
                  const goal = m.goalKey ? agent.goals[m.goalKey] : undefined;
                  return (
                    <td key={m.key} className={`px-3 py-2 text-center ${goal ? getGoalColor(val, goal) : 'text-gray-700'}`}>
                      {m.format === 'currency' ? formatCurrency(val) : (val === 0 ? '—' : val)}
                    </td>
                  );
                })}
              </tr>
            ))}
            {agents.length > 1 && (
              <tr className="border-t-2 border-indigo-200 bg-indigo-50 font-semibold">
                <td className="px-4 py-2 text-indigo-800 sticky left-0 bg-indigo-50">Team Total</td>
                {METRICS.map(m => {
                  const val = metric(m.key);
                  const goal = m.goalKey ? goalSum(m.goalKey) : undefined;
                  return (
                    <td key={m.key} className={`px-3 py-2 text-center ${goal ? getGoalColor(val, goal) : 'text-indigo-800'}`}>
                      {m.format === 'currency' ? formatCurrency(val) : (val === 0 ? '—' : val)}
                    </td>
                  );
                })}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- App ---

export default function App() {
  const [agents, setAgents] = useState<Agent[]>(DEMO_AGENTS);
  const [showAdd, setShowAdd] = useState(false);
  const [view, setView] = useState<'individual' | 'team'>('individual');

  const updateAgent = useCallback((id: string, updated: Agent) => {
    setAgents(prev => prev.map(a => a.id === id ? updated : a));
  }, []);

  const deleteAgent = useCallback((id: string) => {
    setAgents(prev => prev.filter(a => a.id !== id));
  }, []);

  const addAgent = useCallback((name: string, goals: Agent['goals']) => {
    setAgents(prev => [...prev, createEmptyAgent(name, goals)]);
  }, []);

  const defaultGoals = agents.length > 0 ? agents[0].goals : DEFAULT_GOALS;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <header className="bg-gradient-to-r from-blue-950 to-blue-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-white text-xl font-bold tracking-tight">Agent Production Tracker</h1>
            <p className="text-blue-300 text-xs mt-0.5">Life Insurance — Weekly Activity Log</p>
          </div>
          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="bg-blue-900/50 rounded-lg p-1 flex gap-1">
              <button
                onClick={() => setView('individual')}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${view === 'individual' ? 'bg-white text-blue-900' : 'text-blue-200 hover:text-white'}`}
              >
                Individual
              </button>
              <button
                onClick={() => setView('team')}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${view === 'team' ? 'bg-white text-blue-900' : 'text-blue-200 hover:text-white'}`}
              >
                Team View
              </button>
            </div>
            <button
              onClick={() => setShowAdd(true)}
              className="bg-white text-blue-900 rounded-lg px-4 py-2 text-sm font-semibold hover:bg-blue-50 transition-colors flex items-center gap-1.5"
            >
              <span className="text-lg leading-none">+</span> Add Agent
            </button>
          </div>
        </div>
      </header>

      {/* Legend */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-1 flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> At/above goal</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> 75–99% of goal</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" /> Below 75%</span>
        <span className="text-gray-400 ml-2">Click any cell to edit</span>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        {agents.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-3">📋</div>
            <div className="text-lg font-medium">No agents yet</div>
            <div className="text-sm mt-1">Click "Add Agent" to get started</div>
          </div>
        )}

        {view === 'team' && <TeamSummary agents={agents} />}

        {view === 'individual' && agents.map(agent => (
          <AgentSheet
            key={agent.id}
            agent={agent}
            onUpdate={updated => updateAgent(agent.id, updated)}
            onDelete={() => deleteAgent(agent.id)}
          />
        ))}

        {view === 'team' && agents.length > 0 && (
          <div className="mt-2">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 px-1">Individual Detail</div>
            {agents.map(agent => (
              <AgentSheet
                key={agent.id}
                agent={agent}
                onUpdate={updated => updateAgent(agent.id, updated)}
                onDelete={() => deleteAgent(agent.id)}
              />
            ))}
          </div>
        )}
      </main>

      {showAdd && (
        <AddAgentModal
          onAdd={addAgent}
          onClose={() => setShowAdd(false)}
          defaultGoals={defaultGoals}
        />
      )}
    </div>
  );
}
