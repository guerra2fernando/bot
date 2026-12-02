import type { AppSettings } from '../types';
import { keychainGet } from './tauri';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  density: 'comfortable',
  fontScale: 1,
  userName: 'Zach Kelling',
  userCallName: 'Zach',
  userEmail: 'zach@hanzo.ai',
  customInstructions: 'Keep answers concise, direct, and actionable. Execute tasks end-to-end when possible.',
  memoryEnabled: true,
  autoGenerateMemory: true,
  voiceName: 'Helix',
  voiceSpeed: 1,
  voiceLanguage: 'Auto-detect',
  handsFreeVoiceControl: false,
  autoSpeakReplies: false,
  gatewayUrl: 'http://127.0.0.1:18789',
  cloudUrl: 'https://api.hanzo.ai',
  devBranchPrefix: 'hanzo',
  transcriptView: 'normal',
  notifyFinishedResponses: true,
  notifyScheduledTasks: true,
  notifySlackDispatches: true,
  notifyMeetingRecaps: true,
};

const STORAGE_KEY = 'hanzo.bot.settings.v2';

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAppSettings(next: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function applyAppearanceToDocument(settings: Pick<AppSettings, 'theme' | 'density' | 'fontScale'>): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const prefersLight =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: light)').matches;
  const resolved = settings.theme === 'system' ? (prefersLight ? 'light' : 'dark') : settings.theme;

  root.classList.toggle('dark', resolved === 'dark');
  root.classList.toggle('light', resolved === 'light');
  root.setAttribute('data-theme', resolved);
  root.style.setProperty('--hanzo-font-scale', String(settings.fontScale || 1));
  const shell = document.querySelector('.hanzo-bot-shell');
  if (shell) {
    shell.setAttribute('data-density', settings.density);
  }
}

/**
 * Syncs appearance preferences from Hanzo IAM (`GET https://api.hanzo.ai/v1/account/appearance`)
 * when an API token is configured. Responses are treated strictly as data.
 */
export async function syncIamAccountAppearance(
  cloudUrl = 'https://api.hanzo.ai',
): Promise<Partial<Pick<AppSettings, 'theme' | 'density' | 'fontScale'>> | null> {
  try {
    const token = await keychainGet('com.hanzo.bot', 'hanzo_api_key').catch(() => null);
    if (!token) return null;
    const res = await fetch(`${cloudUrl.replace(/\/$/, '')}/v1/account/appearance`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      type?: unknown;
      density?: unknown;
    };
    const patch: Partial<Pick<AppSettings, 'theme' | 'density' | 'fontScale'>> = {};
    if (data.type === 'light' || data.type === 'dark' || data.type === 'system') {
      patch.theme = data.type;
    }
    if (data.density === 'compact' || data.density === 'comfortable') {
      patch.density = data.density;
    }
    return Object.keys(patch).length > 0 ? patch : null;
  } catch {
    return null;
  }
}
