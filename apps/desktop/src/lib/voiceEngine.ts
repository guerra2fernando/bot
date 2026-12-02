import { keychainGet } from './tauri';

export type VoiceTurnState = 'idle' | 'listening' | 'thinking' | 'speaking';

export type VoiceAppCommand =
  | { type: 'switch_bot'; query: string }
  | { type: 'sidebar'; action: 'collapse' | 'expand' | 'toggle' }
  | { type: 'inspector'; action: 'open' | 'close' | 'toggle' | 'library' | 'activity' }
  | { type: 'open_connectors' }
  | { type: 'open_settings' }
  | { type: 'open_meeting' }
  | { type: 'theme'; mode: 'light' | 'dark' }
  | { type: 'hang_up' };

/**
 * Parses spoken hands-free UI control intents before treating speech as a chat turn.
 */
export function parseVoiceAppCommand(utterance: string): VoiceAppCommand | null {
  const clean = utterance.trim().toLowerCase().replace(/[.!?]+$/, '');
  if (!clean) return null;

  if (/^(hang up|end call|stop voice|exit voice|close voice)$/.test(clean)) {
    return { type: 'hang_up' };
  }
  if (/^(collapse sidebar|hide sidebar|close sidebar)$/.test(clean)) {
    return { type: 'sidebar', action: 'collapse' };
  }
  if (/^(expand sidebar|show sidebar|open sidebar)$/.test(clean)) {
    return { type: 'sidebar', action: 'expand' };
  }
  if (/^toggle sidebar$/.test(clean)) {
    return { type: 'sidebar', action: 'toggle' };
  }
  if (/^(open inspector|show inspector|show activity|open activity)$/.test(clean)) {
    return { type: 'inspector', action: 'activity' };
  }
  if (/^(show library|open library)$/.test(clean)) {
    return { type: 'inspector', action: 'library' };
  }
  if (/^(close inspector|hide inspector)$/.test(clean)) {
    return { type: 'inspector', action: 'close' };
  }
  if (/^(open connectors|connect apps|manage connectors|open plugins)$/.test(clean)) {
    return { type: 'open_connectors' };
  }
  if (/^(open settings|preferences|show settings)$/.test(clean)) {
    return { type: 'open_settings' };
  }
  if (/^(join meeting|add to meeting|record meeting|start meeting|open meeting)$/.test(clean)) {
    return { type: 'open_meeting' };
  }
  if (/^(switch to light mode|light mode|enable light mode)$/.test(clean)) {
    return { type: 'theme', mode: 'light' };
  }
  if (/^(switch to dark mode|dark mode|enable dark mode)$/.test(clean)) {
    return { type: 'theme', mode: 'dark' };
  }

  const switchMatch = /^(?:switch to|talk to|open bot|select bot|hey)\s+([a-z0-9 _-]+)$/i.exec(clean);
  if (switchMatch && switchMatch[1].length <= 24) {
    return { type: 'switch_bot', query: switchMatch[1].trim() };
  }
  return null;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

function getBrowserSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as
    | (new () => SpeechRecognitionLike)
    | null;
}

/**
 * Opens a WebAudio microphone level meter (0..1) + optional MediaStream so UI waveforms
 * respond at 60fps to real mic input.
 */
export async function openAudioLevelMonitor(
  onLevel: (level: number, bins: number[]) => void,
  existingStream?: MediaStream,
): Promise<{ stream: MediaStream; stop: () => void }> {
  const stream =
    existingStream ??
    (await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    }));
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 64;
  analyser.smoothingTimeConstant = 0.78;
  source.connect(analyser);

  const data = new Uint8Array(analyser.frequencyBinCount);
  let raf = 0;
  let stopped = false;

  const tick = () => {
    if (stopped) return;
    analyser.getByteFrequencyData(data);
    let sum = 0;
    const bars: number[] = [];
    for (let i = 0; i < 16; i++) {
      const v = (data[i] ?? 0) / 255;
      sum += v;
      bars.push(v);
    }
    onLevel(Math.min(1, (sum / 16) * 1.65), bars);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    stream,
    stop: () => {
      stopped = true;
      cancelAnimationFrame(raf);
      source.disconnect();
      void ctx.close().catch(() => {});
      if (!existingStream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    },
  };
}

/**
 * Transcribes a recorded audio blob via Hanzo `/v1/audio/transcriptions` (`zen-scribe`).
 */
export async function transcribeAudioBlob(
  blob: Blob,
  cloudUrl = 'https://api.hanzo.ai',
  language?: string,
): Promise<string> {
  const token = await keychainGet('com.hanzo.bot', 'hanzo_api_key').catch(() => null);
  const base = cloudUrl.replace(/\/$/, '');
  const form = new FormData();
  form.append('file', blob, 'speech.webm');
  form.append('model', 'zen-scribe');
  if (language && language !== 'Auto-detect') {
    form.append('language', language.slice(0, 2).toLowerCase());
  }
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const path = token ? '/v1/audio/transcriptions' : '/v1/audio/transcriptions/public';
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers,
    body: form,
  });
  if (!res.ok) {
    throw new Error(`Transcription HTTP ${res.status}`);
  }
  const data = (await res.json()) as { text?: string };
  return (data.text ?? '').trim();
}

let activeAudioEl: HTMLAudioElement | null = null;

export function stopActiveSpeechPlayback(): void {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.src = '';
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Speaks text aloud using Hanzo neural TTS (`/v1/audio/speech`, `zen-voice-mini`),
 * seamlessly falling back to the browser's native SpeechSynthesis when offline or unauthenticated.
 */
export async function speakTextAloud(
  text: string,
  options: {
    voice?: string;
    speed?: number;
    cloudUrl?: string;
    onStart?: () => void;
    onEnd?: () => void;
  } = {},
): Promise<void> {
  stopActiveSpeechPlayback();
  const clean = text.replace(/```[\s\S]*?```/g, 'Code snippet shared in chat.').replace(/[*#_`~]/g, '').trim();
  if (!clean) {
    options.onEnd?.();
    return;
  }

  const token = await keychainGet('com.hanzo.bot', 'hanzo_api_key').catch(() => null);
  const base = (options.cloudUrl ?? 'https://api.hanzo.ai').replace(/\/$/, '');

  if (token) {
    try {
      const res = await fetch(`${base}/v1/audio/speech`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          model: 'zen-voice-mini',
          voice: options.voice || 'af_heart',
          response_format: 'mp3',
          speed: options.speed || 1,
          input: clean.slice(0, 1800),
        }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        await new Promise<void>((resolve) => {
          const audio = new Audio(url);
          audio.playbackRate = options.speed || 1;
          activeAudioEl = audio;
          options.onStart?.();
          const finish = () => {
            URL.revokeObjectURL(url);
            if (activeAudioEl === audio) activeAudioEl = null;
            options.onEnd?.();
            resolve();
          };
          audio.onended = finish;
          audio.onerror = finish;
          void audio.play().catch(finish);
        });
        return;
      }
    } catch {
      // Fall through to native Web Speech synthesis
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    await new Promise<void>((resolve) => {
      const utter = new SpeechSynthesisUtterance(clean.slice(0, 1200));
      utter.rate = options.speed || 1;
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Aria') || v.name.includes('Samantha')),
      );
      if (preferred) utter.voice = preferred;
      utter.onstart = () => options.onStart?.();
      utter.onend = () => {
        options.onEnd?.();
        resolve();
      };
      utter.onerror = () => {
        options.onEnd?.();
        resolve();
      };
      window.speechSynthesis.speak(utter);
    });
  } else {
    options.onEnd?.();
  }
}

/**
 * Starts continuous speech recognition (browser SpeechRecognition where available,
 * with MediaRecorder chunked Whisper fallback when Web Speech is absent in WebView).
 */
export async function startContinuousSpeechListener(options: {
  language?: string;
  cloudUrl?: string;
  continuous?: boolean;
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onSpeechOnset?: () => void;
  onError?: (msg: string) => void;
}): Promise<{ stop: () => void }> {
  const Ctor = getBrowserSpeechRecognition();
  if (Ctor) {
    let active = true;
    const rec = new Ctor();
    rec.continuous = options.continuous ?? true;
    rec.interimResults = true;
    rec.lang =
      options.language && options.language !== 'Auto-detect'
        ? options.language === 'Spanish'
          ? 'es-ES'
          : options.language === 'French'
            ? 'fr-FR'
            : options.language === 'German'
              ? 'de-DE'
              : options.language === 'Japanese'
                ? 'ja-JP'
                : options.language === 'Chinese'
                  ? 'zh-CN'
                  : 'en-US'
        : 'en-US';

    rec.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const txt = res?.[0]?.transcript ?? '';
        if (txt) options.onSpeechOnset?.();
        if (res?.isFinal) {
          const settled = txt.trim();
          if (settled) options.onFinal(settled);
        } else {
          interim += txt;
        }
      }
      options.onInterim?.(interim.trim());
    };

    rec.onerror = (e) => {
      if (e.error && e.error !== 'no-speech' && e.error !== 'aborted') {
        options.onError?.(`Mic recognition: ${e.error}`);
      }
    };

    rec.onend = () => {
      if (active && (options.continuous ?? true)) {
        try {
          rec.start();
        } catch {
          // ignore restart race
        }
      }
    };

    try {
      rec.start();
    } catch (err) {
      options.onError?.(err instanceof Error ? err.message : 'Could not start speech recognition');
    }

    return {
      stop: () => {
        active = false;
        try {
          rec.stop();
        } catch {
          // ignore
        }
      },
    };
  }

  // Fallback for WebViews without SpeechRecognition: MediaRecorder -> /v1/audio/transcriptions
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  let active = true;
  const recorder = new MediaRecorder(stream);
  let chunks: BlobPart[] = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
    chunks = [];
    if (blob.size > 1200) {
      void transcribeAudioBlob(blob, options.cloudUrl, options.language)
        .then((txt) => {
          if (txt) options.onFinal(txt);
        })
        .catch((err) => {
          options.onError?.(err instanceof Error ? err.message : 'Transcription unavailable');
        });
    }
    if (active && (options.continuous ?? true)) {
      recorder.start();
      setTimeout(() => {
        if (active && recorder.state === 'recording') recorder.stop();
      }, 4500);
    }
  };

  recorder.start();
  if (options.continuous ?? true) {
    setTimeout(() => {
      if (active && recorder.state === 'recording') recorder.stop();
    }, 4500);
  }

  return {
    stop: () => {
      active = false;
      if (recorder.state === 'recording') {
        recorder.stop();
      }
      stream.getTracks().forEach((t) => t.stop());
    },
  };
}
