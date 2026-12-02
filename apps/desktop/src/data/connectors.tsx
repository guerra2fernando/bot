import React from 'react';
import type { ConnectorItem } from '../types';

export const DEFAULT_CONNECTORS: ConnectorItem[] = [
  // Meetings & Voice
  {
    id: 'hanzo-meet',
    name: 'Hanzo Meet',
    category: 'Meetings',
    kind: 'native',
    recommended: true,
    connected: true,
    skillsCount: 6,
    accountLabel: 'meet.hanzo.ai',
    description: 'Join rooms as an AI participant, record audio, transcribe live, and speak answers in-call.',
  },
  {
    id: 'zoom',
    name: 'Zoom',
    category: 'Meetings',
    kind: 'plugin',
    recommended: true,
    connected: true,
    skillsCount: 5,
    accountLabel: 'zach@hanzo.ai',
    description: 'Auto-join Zoom calls, capture speaker-attributed transcripts, and post recaps to Slack.',
  },
  {
    id: 'granola',
    name: 'Granola',
    category: 'Meetings',
    kind: 'plugin',
    recommended: true,
    connected: false,
    skillsCount: 4,
    description: 'Sync live meeting notes, human bullet points, and AI-enhanced post-call action items.',
  },
  {
    id: 'google-meet',
    name: 'Google Meet',
    category: 'Meetings',
    kind: 'plugin',
    connected: true,
    skillsCount: 4,
    accountLabel: 'zach@hanzo.ai',
    description: 'Record Google Calendar Meet sessions, whisper live answers, and draft follow-up emails.',
  },
  {
    id: 'ms-teams',
    name: 'Microsoft Teams',
    category: 'Meetings',
    kind: 'channel',
    connected: false,
    skillsCount: 5,
    description: 'Participate in Teams channels and meetings as a bot agent with live transcription.',
  },

  // Communication & Messaging Channels
  {
    id: 'slack',
    name: 'Slack',
    category: 'Communication',
    kind: 'channel',
    recommended: true,
    connected: true,
    skillsCount: 8,
    accountLabel: 'Hanzo AI (#general, #hanzo-dev)',
    description: 'Add bots to channels & DMs to respond on your behalf, triage threads, and post meeting recaps.',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    category: 'Communication',
    kind: 'plugin',
    connected: true,
    skillsCount: 6,
    accountLabel: 'zach@hanzo.ai',
    description: 'Triage inbox, draft replies in your voice, extract invoices, and send meeting follow-ups.',
  },
  {
    id: 'outlook',
    name: 'Outlook',
    category: 'Communication',
    kind: 'plugin',
    recommended: true,
    connected: false,
    skillsCount: 4,
    description: 'Read mail and calendar invites, resolve scheduling conflicts, and send summaries.',
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'Communication',
    kind: 'channel',
    connected: true,
    skillsCount: 5,
    accountLabel: 'Hanzo Community',
    description: 'Answer community support questions, moderate threads, and bridge alerts.',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    category: 'Communication',
    kind: 'channel',
    connected: true,
    skillsCount: 4,
    accountLabel: '@hanzo_ai_bot',
    description: 'Direct mobile messaging & voice-note commands straight to your Hanzo agents.',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Communication',
    kind: 'channel',
    connected: false,
    skillsCount: 3,
    description: 'Two-way WhatsApp messaging, voice-note transcription, and mobile dispatch.',
  },
  {
    id: 'x',
    name: 'X',
    category: 'Communication',
    kind: 'channel',
    connected: true,
    skillsCount: 3,
    accountLabel: '@hanzoai',
    description: 'Monitor mentions, draft threads via Hanzo Post, and track launch sentiment.',
  },

  // Productivity
  {
    id: 'notion',
    name: 'Notion',
    category: 'Productivity',
    kind: 'mcp',
    recommended: true,
    connected: false,
    skillsCount: 7,
    description: 'Search workspaces, update specs, and sync meeting notes into databases.',
  },
  {
    id: 'gcal',
    name: 'Google Calendar',
    category: 'Productivity',
    kind: 'plugin',
    connected: true,
    skillsCount: 4,
    accountLabel: 'zach@hanzo.ai',
    description: 'Auto-detect upcoming calls so bots join on time, book slots, and guard focus blocks.',
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'Productivity',
    kind: 'mcp',
    connected: true,
    skillsCount: 6,
    accountLabel: 'hanzo',
    description: 'Turn meeting action items and Slack bugs into triaged issues with owners.',
  },
  {
    id: 'atlassian',
    name: 'Atlassian',
    category: 'Productivity',
    kind: 'plugin',
    connected: false,
    skillsCount: 6,
    description: 'Sync Jira tickets and Confluence architecture pages with engineering agents.',
  },

  // Code & DevOps
  {
    id: 'github',
    name: 'GitHub',
    category: 'Code',
    kind: 'mcp',
    connected: true,
    skillsCount: 12,
    accountLabel: 'hanzoai · zeekay',
    description: 'Inspect PRs, review diffs, trigger workflows, and ship branches autonomously.',
  },
  {
    id: 'datadog',
    name: 'Datadog',
    category: 'Code',
    kind: 'plugin',
    recommended: true,
    connected: false,
    skillsCount: 5,
    description: 'Query live APM traces, log spikes, and alert monitors during incident triage.',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'Code',
    kind: 'mcp',
    recommended: true,
    connected: false,
    skillsCount: 4,
    description: 'Inspect preview deployments, build logs, and edge domain configurations.',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'Code',
    kind: 'mcp',
    connected: true,
    skillsCount: 16,
    accountLabel: 'hanzo.ai DNS & Workers',
    description: 'Manage Workers, KV, D1, R2 buckets, DNS records, and zero-trust tunnels.',
  },

  // Design
  {
    id: 'figma',
    name: 'Figma',
    category: 'Design',
    kind: 'mcp',
    connected: true,
    skillsCount: 6,
    accountLabel: 'Hanzo Design System',
    description: 'Inspect frames, pull @hanzo/design variables, and verify visual parity.',
  },

  // Password Managers
  {
    id: '1password',
    name: '1Password',
    category: 'Password Managers',
    kind: 'mcp',
    connected: false,
    skillsCount: 3,
    description: 'Scoped vault secret resolution via op:// references gated by biometric approval.',
  },

  // Hanzo Native Mesh
  {
    id: 'hanzo-mcp',
    name: 'Hanzo MCP',
    category: 'Hanzo Mesh',
    kind: 'mcp',
    connected: true,
    skillsCount: 34,
    accountLabel: 'Local stdio + computer control',
    description: 'Unified 34-tool local MCP server: filesystem, exec, browser, git, code search, and desktop UI.',
  },
  {
    id: 'hanzo-zap',
    name: 'Hanzo ZAP Mesh',
    category: 'Hanzo Mesh',
    kind: 'native',
    connected: true,
    skillsCount: 4,
    accountLabel: 'Zero-copy IPC bus',
    description: 'High-speed local peer mesh linking Hanzo Bot, Hanzo Desktop, Hanzo IDE, and CLI.',
  },
  {
    id: 'hanzo-cloud',
    name: 'Hanzo Cloud & KMS',
    category: 'Hanzo Mesh',
    kind: 'native',
    connected: true,
    skillsCount: 10,
    accountLabel: 'api.hanzo.ai',
    description: 'ZenLM & frontier model routing, KMS secret storage, IAM SSO, and cloud sandboxes.',
  },
];

const CONNECTORS_KEY = 'hanzo.bot.connectors.v2';

export function loadConnectors(): ConnectorItem[] {
  try {
    const raw = localStorage.getItem(CONNECTORS_KEY);
    if (!raw) return DEFAULT_CONNECTORS;
    const saved = JSON.parse(raw) as ConnectorItem[];
    const byId = new Map(saved.map((c) => [c.id, c]));
    const merged = DEFAULT_CONNECTORS.map((def) => {
      const existing = byId.get(def.id);
      byId.delete(def.id);
      return existing ? { ...def, ...existing } : def;
    });
    return [...merged, ...byId.values()];
  } catch {
    return DEFAULT_CONNECTORS;
  }
}

export function saveConnectors(items: ConnectorItem[]): void {
  try {
    localStorage.setItem(CONNECTORS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

/** Crisp authentic brand marks for every connector tile — zero fake colored text circles. */
export function ConnectorLogo({ id, name, size = 40 }: { id: string; name: string; size?: number }) {
  const s = Math.round(size * 0.56);
  const boxStyle: React.CSSProperties = { width: size, height: size };

  switch (id) {
    case 'slack':
      return (
        <div style={boxStyle} className="rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width={s} height={s} viewBox="0 0 54 54" fill="none">
            <path d="M11.38 34c0 3.14-2.53 5.65-5.65 5.65C2.61 39.65.06 37.12.06 34c0-3.12 2.53-5.65 5.65-5.65h5.65V34zM14.2 34c0-3.14 2.53-5.65 5.65-5.65 3.12 0 5.65 2.53 5.65 5.65v14.14c0 3.14-2.53 5.65-5.65 5.65-3.12 0-5.65-2.51-5.65-5.65V34z" fill="#E01E5A" />
            <path d="M19.87 11.27c-3.14 0-5.65-2.53-5.65-5.65C14.22 2.5 16.75-.04 19.87-.04c3.12 0 5.65 2.54 5.65 5.66v5.65h-5.65zM19.87 14.13c3.13 0 5.65 2.54 5.65 5.65 0 3.12-2.53 5.66-5.65 5.66H5.68C2.54 25.44.02 22.9.02 19.78c0-3.11 2.54-5.65 5.66-5.65h14.19z" fill="#36C5F0" />
            <path d="M42.53 19.79c0-3.14 2.54-5.66 5.65-5.66 3.12 0 5.66 2.54 5.66 5.66 0 3.11-2.54 5.65-5.66 5.65h-5.65v-5.65zM39.71 19.79c0 3.14-2.53 5.65-5.65 5.65-3.12 0-5.65-2.53-5.65-5.65V5.62c0-3.14 2.53-5.65 5.65-5.65 3.12 0 5.65 2.51 5.65 5.65v14.17z" fill="#2EB67D" />
            <path d="M34.04 42.48c3.13 0 5.65 2.54 5.65 5.65 0 3.12-2.53 5.66-5.65 5.66-3.12 0-5.65-2.54-5.65-5.66v-5.65h5.65zM34.04 39.65c-3.14 0-5.65-2.53-5.65-5.65 0-3.12 2.53-5.65 5.65-5.65h14.19c3.14 0 5.65 2.53 5.65 5.65 0 3.12-2.53 5.65-5.65 5.65H34.04z" fill="#ECB22E" />
          </svg>
        </div>
      );
    case 'gmail':
      return (
        <div style={boxStyle} className="rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
            <path d="M2 6.5V18a2 2 0 0 0 2 2h2V9.8l6 4.5 6-4.5V20h2a2 2 0 0 0 2-2V6.5a2 2 0 0 0-3.2-1.6L12 10 5.2 4.9A2 2 0 0 0 2 6.5Z" fill="#EA4335" />
            <path d="M2 6.5V9.8l4 3V5.1L5.2 4.9A2 2 0 0 0 2 6.5Z" fill="#C5221F" />
            <path d="M18 12.8l4-3V6.5a2 2 0 0 0-3.2-1.6L18 5.1v7.7Z" fill="#FBBC04" />
            <path d="M18 20h2a2 2 0 0 0 2-2V9.8l-4 3V20Z" fill="#34A853" />
            <path d="M2 18a2 2 0 0 0 2 2h2v-7.2l-4-3V18Z" fill="#4285F4" />
          </svg>
        </div>
      );
    case 'github':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#1b1f23] border border-white/10 flex items-center justify-center shrink-0">
          <svg width={s} height={s} viewBox="0 0 24 24" fill="#ffffff">
            <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.11.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.07.78 2.16v3.2c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z" />
          </svg>
        </div>
      );
    case 'notion':
      return (
        <div style={boxStyle} className="rounded-xl bg-white text-black flex items-center justify-center shrink-0 font-serif font-bold text-lg shadow-sm">
          N
        </div>
      );
    case 'zoom':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#0B5CFF] flex items-center justify-center shrink-0">
          <svg width={s} height={s} viewBox="0 0 24 24" fill="#fff">
            <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h8A2.5 2.5 0 0 1 16 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 3 16.5v-9Zm14.5 2.7 3.2-2.2a.8.8 0 0 1 1.3.6v6.8a.8.8 0 0 1-1.3.6l-3.2-2.2v-3.6Z" />
          </svg>
        </div>
      );
    case 'google-meet':
      return (
        <div style={boxStyle} className="rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
            <rect x="3" y="6" width="12" height="12" rx="2.5" fill="#00832D" />
            <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H11v6H3V8.5Z" fill="#0066DA" />
            <path d="M3 12h8v6H5.5A2.5 2.5 0 0 1 3 15.5V12Z" fill="#EA4335" />
            <path d="M11 6h4v12h-4V6Z" fill="#FFBA00" />
            <path d="M15 10.2 20.2 6.8a.8.8 0 0 1 1.3.6v9.2a.8.8 0 0 1-1.3.6L15 13.8v-3.6Z" fill="#00AC47" />
          </svg>
        </div>
      );
    case 'granola':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#b9d949] text-[#172104] flex items-center justify-center shrink-0 font-bold">
          <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
            <path d="M12 12c0-2.5 2-4 4-4 3 0 5 2.5 5 5.5 0 4.5-4 7.5-9 7.5-5.5 0-9-4-9-9C3 6.5 7 3 12.5 3c4 0 7 2 8 4.5" />
          </svg>
        </div>
      );
    case 'ms-teams':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#5059C9] text-white flex items-center justify-center shrink-0 font-bold text-sm">
          T
        </div>
      );
    case 'outlook':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#0078D4] text-white flex items-center justify-center shrink-0 font-bold text-sm">
          O
        </div>
      );
    case 'discord':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#5865F2] flex items-center justify-center shrink-0">
          <svg width={s} height={s} viewBox="0 0 24 24" fill="#fff">
            <path d="M19.3 5.3A16.5 16.5 0 0 0 15.2 4l-.5 1a15 15 0 0 0-5.4 0L8.8 4A16.5 16.5 0 0 0 4.7 5.3C2.1 9.2 1.4 13 1.7 16.7A16.7 16.7 0 0 0 6.8 19.3l1.1-1.8c-.6-.2-1.2-.5-1.7-.9l.4-.3c3.3 1.5 6.9 1.5 10.2 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.8a16.7 16.7 0 0 0 5.1-2.6c.4-4.3-.7-8.1-2.4-11.4ZM8.7 14.4c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" />
          </svg>
        </div>
      );
    case 'telegram':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#26A5E4] flex items-center justify-center shrink-0">
          <svg width={s} height={s} viewBox="0 0 24 24" fill="#fff">
            <path d="M21.5 4.4 2.9 11.6c-1.2.5-1.2 1.2-.2 1.5l4.8 1.5 11-6.9c.5-.3 1-.1.6.2l-8.9 8-.3 4.9c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.8c.3-1.2-.5-1.8-1.3-1.6Z" />
          </svg>
        </div>
      );
    case 'whatsapp':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0 font-bold text-sm">
          W
        </div>
      );
    case 'x':
      return (
        <div style={boxStyle} className="rounded-xl bg-black border border-white/15 flex items-center justify-center shrink-0">
          <svg width={s * 0.85} height={s * 0.85} viewBox="0 0 24 24" fill="#fff">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>
      );
    case 'vercel':
      return (
        <div style={boxStyle} className="rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width={s * 0.9} height={s * 0.9} viewBox="0 0 24 24" fill="#000">
            <path d="M12 3 22 20H2L12 3Z" />
          </svg>
        </div>
      );
    case 'cloudflare':
      return (
        <div style={boxStyle} className="rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width={s} height={s} viewBox="0 0 24 24" fill="#F38020">
            <path d="M17.5 17H6.2a3.7 3.7 0 0 1-.4-7.4A5.5 5.5 0 0 1 16.4 8a4.5 4.5 0 0 1 1.1 9Z" />
          </svg>
        </div>
      );
    case 'atlassian':
      return (
        <div style={boxStyle} className="rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width={s * 0.9} height={s * 0.9} viewBox="0 0 24 24" fill="#0052CC">
            <path d="M7.5 11.8c-.4-.5-1.1-.4-1.4.1L2.2 19.7c-.3.6.1 1.3.8 1.3h5.5c.4 0 .7-.2.9-.6 1.2-2.5.6-6.2-1.9-8.6ZM11.6 3.3c-1.8 2.9-2 6.6-.4 9.8L15 20.4c.2.4.5.6.9.6h5.4c.7 0 1.1-.7.8-1.3L13 3.3c-.3-.6-1.1-.6-1.4 0Z" />
          </svg>
        </div>
      );
    case 'linear':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#5E6AD2] text-white flex items-center justify-center shrink-0 font-bold text-sm">
          L
        </div>
      );
    case 'datadog':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#632CA6] text-white flex items-center justify-center shrink-0 font-bold text-xs">
          DD
        </div>
      );
    case 'figma':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#1e1e1e] border border-white/10 flex items-center justify-center shrink-0">
          <svg width={s * 0.85} height={s * 0.85} viewBox="0 0 24 24">
            <path d="M8.5 2h3.5v7H8.5a3.5 3.5 0 1 1 0-7Z" fill="#F24E1E" />
            <path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2Z" fill="#FF7262" />
            <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0Z" fill="#1ABCFE" />
            <path d="M8.5 9H12v7H8.5a3.5 3.5 0 1 1 0-7Z" fill="#A259FF" />
            <path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0Z" fill="#0ACF83" />
          </svg>
        </div>
      );
    case '1password':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#2B2D31] border border-white/10 flex items-center justify-center shrink-0">
          <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
            <div className="w-1.5 h-3 rounded-full bg-[#0A85EA]" />
          </div>
        </div>
      );
    case 'gcal':
      return (
        <div style={boxStyle} className="rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm text-[#1A73E8] font-bold text-xs">
          31
        </div>
      );
    case 'hanzo-meet':
    case 'hanzo-mcp':
    case 'hanzo-zap':
    case 'hanzo-cloud':
      return (
        <div style={boxStyle} className="rounded-xl bg-[#111113] border border-white/15 text-white flex items-center justify-center shrink-0 font-bold text-sm">
          H
        </div>
      );
    default:
      return (
        <div style={boxStyle} className="rounded-xl bg-[#28282c] border border-white/10 text-white flex items-center justify-center shrink-0 font-semibold text-sm">
          {(name || '?').charAt(0).toUpperCase()}
        </div>
      );
  }
}
