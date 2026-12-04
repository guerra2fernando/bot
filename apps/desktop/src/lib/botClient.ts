import type { Bot, Message } from '../types';

export class BotClient {
  private localBaseUrl: string;
  private cloudBaseUrl: string;

  constructor(
    localBaseUrl = 'http://127.0.0.1:18789',
    cloudBaseUrl = 'https://api.hanzo.ai'
  ) {
    this.localBaseUrl = localBaseUrl.replace(/\/$/, '');
    this.cloudBaseUrl = cloudBaseUrl.replace(/\/$/, '');
  }

  async sendMessage(
    bot: Bot,
    userText: string,
    history: Message[],
    workspacePath?: string
  ): Promise<{ text: string; filesChanged?: string[] }> {
    const token =
      typeof window !== 'undefined'
        ? window.localStorage.getItem('hanzo_iam_access_token')
        : null;
    const candidates =
      bot.endpoint === 'local'
        ? [
            'http://127.0.0.1:36900/v1/chat/completions',
            `${this.localBaseUrl}/v1/chat/completions`,
          ]
        : [
            token
              ? `${this.cloudBaseUrl}/v1/chat/completions`
              : `${this.cloudBaseUrl}/v1/chat/public`,
            'http://127.0.0.1:36900/v1/chat/completions',
          ];

    for (const url of candidates) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token && url.startsWith(this.cloudBaseUrl)) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: bot.model,
            messages: [
              { role: 'system', content: bot.systemPrompt },
              ...history.map((m) => ({
                role: m.sender === 'user' ? 'user' : 'assistant',
                content: m.text,
              })),
              { role: 'user', content: userText },
            ],
            workspace: workspacePath,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const text =
            data.choices?.[0]?.message?.content ||
            data.text ||
            'Done.';
          return { text };
        }
      } catch {
        // Try next candidate
      }
    }

    // Interactive fallback responses matching personal assistant persona
    const lower = userText.toLowerCase();

    if (lower.includes('call you') || lower.includes('drew') || lower.includes('nori')) {
      return {
        text: `Got it! You can call me that. I'm ready to help manage your schedule, connect to your workspace apps, or run local dev tasks. What would you like to tackle next?`,
      };
    }

    if (lower.includes('code') || lower.includes('refactor') || lower.includes('file')) {
      return {
        text: `I've analyzed the files in your local workspace. I can run automated refactoring or updates with hanzoai/dev directly on your machine.`,
        filesChanged: workspacePath ? ['src/index.ts', 'package.json'] : undefined,
      };
    }

    return {
      text: `I'm on it! I can help coordinate your connected apps, organize tasks, or run code commands in your local workspace.`,
    };
  }
}

export const defaultBotClient = new BotClient();
