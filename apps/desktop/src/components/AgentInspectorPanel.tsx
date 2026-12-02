import React, { useState } from 'react';
import {
  X,
  Clock,
  Calendar,
  ChevronRight,
  ChevronDown,
  FileText,
  Video,
  Plus,
  Pencil,
  Trash2,
  Hash,
} from 'lucide-react';
import { Face } from './Face';
import { WindowCaptionButtons } from './Header';
import { ConnectorLogo } from '../data/connectors';
import type { Bot, BotRoutine, LibraryItem, LocalWorkspace } from '../types';

interface AgentInspectorPanelProps {
  bot: Bot;
  workspace: LocalWorkspace | null;
  libraryItems: LibraryItem[];
  voiceName: string;
  voiceSpeed: number;
  voiceLanguage: string;
  handsFreeVoiceControl: boolean;
  isMaximized?: boolean;
  showWindowControls?: boolean;
  initialTab?: 'activity' | 'library';
  onClose: () => void;
  onToggleRoutine: (routineId: string, enabled: boolean) => void;
  onAddRoutine: (routine: BotRoutine) => void;
  onOpenMeetingModal: () => void;
  onOpenSlackSetup: () => void;
  onOpenWorkspaceModal: () => void;
  onVoiceChange: (patch: {
    voiceName?: string;
    voiceSpeed?: number;
    voiceLanguage?: string;
    handsFreeVoiceControl?: boolean;
  }) => void;
  onEditBot: () => void;
  onDeleteBot: () => void;
}

const VOICE_PRESETS = [
  { label: 'Helix 1.0x', voice: 'Helix', speed: 1 },
  { label: 'Liora 1.0x', voice: 'Liora', speed: 1 },
  { label: 'Aria 1.0x', voice: 'Aria', speed: 1 },
  { label: 'Sol 1.15x', voice: 'Sol', speed: 1.15 },
  { label: 'Nova 1.0x', voice: 'Nova', speed: 1 },
  { label: 'Echo 1.25x', voice: 'Echo', speed: 1.25 },
];

const LANGUAGES = ['Auto-detect', 'English', 'Spanish', 'French', 'German', 'Japanese', 'Chinese'];

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-10 h-[22px] rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
        checked ? 'bg-[#3b82f6] justify-end' : 'bg-[var(--secondary)] justify-start'
      }`}
    >
      <span className="w-[18px] h-[18px] rounded-full bg-white shadow-sm block" />
    </button>
  );
}

function ComputerMiniMonitor({ awake }: { awake: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="w-14 h-9 rounded-lg bg-[var(--secondary)] border border-[var(--pane-edge)] flex items-center justify-center relative shrink-0"
    >
      {awake ? (
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
      ) : (
        <>
          <span className="absolute top-0.5 right-1.5 text-[9px] font-semibold text-[var(--muted-foreground)]">
            z
          </span>
          <div className="w-5 h-3.5 rounded bg-[var(--surface-card-emphasis)] flex items-center justify-center gap-1">
            <span className="w-1 h-1 rounded-full bg-[var(--muted-foreground)]" />
            <span className="w-1 h-1 rounded-full bg-[var(--muted-foreground)]" />
          </div>
        </>
      )}
    </div>
  );
}

export function AgentInspectorPanel({
  bot,
  workspace,
  libraryItems,
  voiceName,
  voiceSpeed,
  voiceLanguage,
  handsFreeVoiceControl,
  isMaximized = false,
  showWindowControls = false,
  initialTab = 'activity',
  onClose,
  onToggleRoutine,
  onAddRoutine,
  onOpenMeetingModal,
  onOpenSlackSetup,
  onOpenWorkspaceModal,
  onVoiceChange,
  onEditBot,
  onDeleteBot,
}: AgentInspectorPanelProps) {
  const [tab, setTab] = useState<'activity' | 'library'>(initialTab);
  const [hideSuggested, setHideSuggested] = useState(false);
  const [addingRoutine, setAddingRoutine] = useState(false);
  const [newRoutineTitle, setNewRoutineTitle] = useState('');
  const [newRoutineSched, setNewRoutineSched] = useState('Every morning at 9:00 AM');

  const routines = bot.routines ?? [];
  const currentVoiceLabel = `${voiceName} ${voiceSpeed.toFixed(voiceSpeed % 1 === 0 ? 1 : 2)}x`;

  const handleCreateRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoutineTitle.trim()) return;
    onAddRoutine({
      id: `rt_${Date.now()}`,
      title: newRoutineTitle.trim(),
      scheduleLabel: newRoutineSched,
      cron: '0 9 * * *',
      enabled: true,
    });
    setNewRoutineTitle('');
    setAddingRoutine(false);
  };

  return (
    <aside
      data-parity-key="bots.panel"
      aria-label={`${bot.name} details`}
      className="w-[316px] max-w-full h-full bg-[var(--pane-fill)] border-l border-[var(--pane-edge)] flex flex-col select-none shrink-0"
    >
      {/* Top Bar with Close + Deduplicated Window Controls (Screenshot 002854 parity) */}
      <div
        data-tauri-drag-region
        className="h-[52px] px-3.5 flex items-center justify-between shrink-0 drag-region"
      >
        <button
          type="button"
          onClick={onClose}
          className="no-drag w-[34px] h-[34px] rounded-full bg-[var(--surface-card-emphasis)] hover:bg-[var(--secondary)] border border-[var(--pane-edge)] flex items-center justify-center text-[var(--foreground)] transition-colors"
          aria-label="Close panel"
          title="Close inspector"
        >
          <X className="w-4 h-4" />
        </button>

        {showWindowControls && <WindowCaptionButtons isMaximized={isMaximized} />}
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        {/* Centered Portrait + Name + Segmented [Activity | Library] Tabs */}
        <div className="flex flex-col items-center pt-1 pb-5 gap-3">
          <Face
            size={72}
            avatar={bot.avatar}
            emoji={bot.emoji}
            name={bot.name}
            isStarred={bot.isStarred}
          />
          <div className="text-center">
            <h2 className="text-[18px] font-semibold text-[var(--foreground)] leading-6">
              {bot.name}
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{bot.role}</p>
          </div>

          <div
            data-parity-key="bots.panel.tabs"
            role="tablist"
            className="inline-flex items-center p-0.5 rounded-full bg-[var(--surface-card-emphasis)] border border-[var(--pane-edge)]"
          >
            {(['activity', 'library'] as const).map((id) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(id)}
                  className={`h-7 px-3.5 rounded-full text-[12.5px] transition-colors ${
                    active
                      ? 'bg-[var(--secondary)] text-[var(--foreground)] font-medium'
                      : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {id === 'activity' ? 'Activity' : 'Library'}
                </button>
              );
            })}
          </div>
        </div>

        {tab === 'activity' ? (
          <div className="flex flex-col gap-5">
            {/* Upcoming Scheduled Routines */}
            <section data-parity-key="bots.panel.upcoming" className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-[12.5px] text-[var(--muted-foreground)] font-normal">Upcoming</h3>
                <button
                  type="button"
                  onClick={() => setAddingRoutine((v) => !v)}
                  className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              {addingRoutine && (
                <form
                  onSubmit={handleCreateRoutine}
                  className="rounded-xl bg-[var(--surface-card-emphasis)] border border-[var(--pane-edge)] p-3 flex flex-col gap-2 text-xs"
                >
                  <input
                    type="text"
                    placeholder="Routine task (e.g. Triage #support)"
                    value={newRoutineTitle}
                    onChange={(e) => setNewRoutineTitle(e.target.value)}
                    autoFocus
                    className="w-full rounded-lg bg-[var(--side-fill)] border border-[var(--pane-edge)] px-2.5 py-1.5 text-[var(--foreground)] focus:outline-none"
                  />
                  <select
                    value={newRoutineSched}
                    onChange={(e) => setNewRoutineSched(e.target.value)}
                    className="w-full rounded-lg bg-[var(--side-fill)] border border-[var(--pane-edge)] px-2.5 py-1.5 text-[var(--foreground)] focus:outline-none"
                  >
                    <option value="Every 15 minutes">Every 15 minutes</option>
                    <option value="Every hour">Every hour</option>
                    <option value="Every morning at 9:00 AM">Every morning at 9:00 AM</option>
                    <option value="Weekdays at 5:00 PM">Weekdays at 5:00 PM</option>
                  </select>
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAddingRoutine(false)}
                      className="px-2.5 py-1 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-medium"
                    >
                      Save
                    </button>
                  </div>
                </form>
              )}

              <div className="rounded-2xl bg-[var(--surface-card-emphasis)] border border-[var(--pane-edge)] divide-y divide-[var(--pane-edge)]">
                {routines.length === 0 ? (
                  <div className="px-3.5 py-3 text-xs text-[var(--muted-foreground)]">
                    No scheduled routines yet. Click + Add so {bot.name} works autonomously on a schedule.
                  </div>
                ) : (
                  routines.map((rt) => (
                    <div key={rt.id} className="px-3.5 py-2.5 flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[var(--muted-foreground)] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] text-[var(--foreground)] truncate">{rt.title}</div>
                        <div className="text-xs text-[var(--muted-foreground)] truncate">
                          {rt.enabled ? rt.scheduleLabel : 'Paused'}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={rt.enabled}
                        onChange={(next) => onToggleRoutine(rt.id, next)}
                        label={`Toggle ${rt.title}`}
                      />
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Suggested / Active Meeting & Slack Bindings (Screenshot 002854 exact layout) */}
            {!hideSuggested && (
              <section className="flex flex-col gap-2">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-[12.5px] text-[var(--muted-foreground)] font-normal">Suggested</h3>
                  <button
                    type="button"
                    onClick={() => setHideSuggested(true)}
                    className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  >
                    Hide
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenMeetingModal}
                  className="w-full rounded-2xl bg-[var(--surface-card-emphasis)] hover:bg-[var(--secondary)] border border-[var(--pane-edge)] px-3.5 py-3 flex items-center gap-3 text-left transition-colors"
                >
                  <Calendar className="w-4 h-4 text-[var(--muted-foreground)] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] text-[var(--foreground)] font-medium">Add to meeting</div>
                    <div className="text-xs text-[var(--muted-foreground)] truncate">
                      Record, transcribe & capture action items
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onOpenSlackSetup}
                  className="w-full rounded-2xl bg-[var(--surface-card-emphasis)] hover:bg-[var(--secondary)] border border-[var(--pane-edge)] px-3.5 py-3 flex items-center gap-3 text-left transition-colors"
                >
                  <ConnectorLogo id="slack" name="Slack" size={22} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] text-[var(--foreground)] font-medium">Slack</div>
                    <div className="text-xs text-[var(--muted-foreground)] truncate">
                      {bot.slack?.enabled
                        ? `Connected · ${bot.slack.channels.join(', ')}`
                        : 'Connect to respond in channels & DMs'}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)] shrink-0" />
                </button>
              </section>
            )}

            {/* Bot's Computer */}
            <section data-parity-key="bots.panel.computer" className="flex flex-col gap-2">
              <h3 className="text-[12.5px] text-[var(--muted-foreground)] font-normal px-1">Computer</h3>
              <button
                type="button"
                onClick={onOpenWorkspaceModal}
                className="w-full rounded-2xl bg-[var(--surface-card-emphasis)] hover:bg-[var(--secondary)] border border-[var(--pane-edge)] px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] text-[var(--foreground)] font-medium">
                    Bot&apos;s computer
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)] truncate mt-0.5">
                    {workspace ? `Awake · ${workspace.name}` : 'Asleep'}
                  </div>
                </div>
                <ComputerMiniMonitor awake={Boolean(workspace)} />
              </button>
            </section>

            {/* Voice Chat Preferences */}
            <section data-parity-key="bots.panel.voice" className="flex flex-col gap-2">
              <h3 className="text-[12.5px] text-[var(--muted-foreground)] font-normal px-1">Voice chat</h3>
              <div className="rounded-2xl bg-[var(--surface-card-emphasis)] border border-[var(--pane-edge)] divide-y divide-[var(--pane-edge)] text-[13px]">
                <div className="px-3.5 h-11 flex items-center justify-between gap-2">
                  <span className="text-[var(--foreground)]">Voice</span>
                  <div className="relative flex items-center">
                    <select
                      aria-label="Voice preset"
                      value={currentVoiceLabel}
                      onChange={(e) => {
                        const found = VOICE_PRESETS.find((p) => p.label === e.target.value);
                        if (found) onVoiceChange({ voiceName: found.voice, voiceSpeed: found.speed });
                      }}
                      className="appearance-none bg-transparent pr-5 py-1 text-right text-[var(--foreground)] focus:outline-none cursor-pointer"
                    >
                      {!VOICE_PRESETS.some((p) => p.label === currentVoiceLabel) && (
                        <option value={currentVoiceLabel} className="bg-[var(--popover)]">
                          {currentVoiceLabel}
                        </option>
                      )}
                      {VOICE_PRESETS.map((p) => (
                        <option key={p.label} value={p.label} className="bg-[var(--popover)]">
                          {p.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[var(--muted-foreground)] pointer-events-none absolute right-0" />
                  </div>
                </div>

                <div className="px-3.5 h-11 flex items-center justify-between gap-2">
                  <span className="text-[var(--foreground)]">Language</span>
                  <div className="relative flex items-center">
                    <select
                      aria-label="Voice language"
                      value={voiceLanguage}
                      onChange={(e) => onVoiceChange({ voiceLanguage: e.target.value })}
                      className="appearance-none bg-transparent pr-5 py-1 text-right text-[var(--foreground)] focus:outline-none cursor-pointer"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang} value={lang} className="bg-[var(--popover)]">
                          {lang}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[var(--muted-foreground)] pointer-events-none absolute right-0" />
                  </div>
                </div>

                <div className="px-3.5 h-11 flex items-center justify-between gap-2">
                  <span className="text-[var(--foreground)]">Hands-free control</span>
                  <ToggleSwitch
                    checked={handsFreeVoiceControl}
                    onChange={(next) => onVoiceChange({ handsFreeVoiceControl: next })}
                    label="Hands-free voice control"
                  />
                </div>
              </div>
            </section>

            {/* Edit / Delete Bot */}
            <div className="pt-1 flex items-center justify-between px-1 text-xs text-[var(--muted-foreground)]">
              <button
                type="button"
                onClick={onEditBot}
                className="hover:text-[var(--foreground)] inline-flex items-center gap-1.5 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit {bot.name}</span>
              </button>
              <button
                type="button"
                onClick={onDeleteBot}
                className="hover:text-red-400 inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ) : (
          /* Library Tab */
          <div data-parity-key="bots.panel.library" className="flex flex-col gap-2.5">
            {libraryItems.length === 0 ? (
              <div className="rounded-2xl bg-[var(--surface-card-emphasis)] border border-[var(--pane-edge)] px-4 py-6 text-center text-xs text-[var(--muted-foreground)] leading-relaxed">
                Meeting recordings, action-item summaries, Slack dispatches, and files shared with {bot.name} appear here.
              </div>
            ) : (
              <div className="rounded-2xl bg-[var(--surface-card-emphasis)] border border-[var(--pane-edge)] divide-y divide-[var(--pane-edge)]">
                {libraryItems.map((item) => (
                  <div key={item.id} className="px-3.5 py-2.5 flex items-center gap-2.5">
                    {item.kind === 'meeting' ? (
                      <Video className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : item.kind === 'slack' ? (
                      <Hash className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-[var(--muted-foreground)] shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] text-[var(--foreground)] truncate">{item.title}</div>
                      <div className="text-xs text-[var(--muted-foreground)] truncate">
                        {item.subtitle} · {item.createdAt}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
