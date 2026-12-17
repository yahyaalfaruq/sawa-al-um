'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowRight,
  Check,
  Menu,
  MessageSquare,
  Mic,
  MicOff,
  Paperclip,
  Phone,
  PhoneOff,
  Plus,
  RotateCcw,
  Send,
  Smile,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';

const EmojiPicker = dynamic(() => import('emoji-picker-react'), { ssr: false });
import {
  createDefaultTkAssessment,
  JenjangPendidikan,
  SD_SAWA_SUBJECTS,
  StudentGradeItem,
  StudentRecord
} from '@/lib/students-mock';
import {
  getOperatorSession,
  getWaliAuthorizedStudents,
  getWaliSession,
  listStudents,
  upsertStudent
} from '@/lib/students-store';
import {
  getSawaBotContextHint,
  getSawaBotRoleProfile,
  SawaBotRole
} from '@/lib/sawa-ai-engine';
import {
  filterStudentsForSession,
  getSiakadRoleLabel,
  normalizeSiakadRole
} from '@/lib/siakad-rbac';
import { useToast } from '@/components/ToastProvider';

type MascotState =
  | 'idle'
  | 'thinking'
  | 'scanning'
  | 'listening'
  | 'speaking'
  | 'success'
  | 'error'
  | 'blush'
  | 'blushing'
  | 'sad'
  | 'apologetic'
  | 'angry'
  | 'happy'
  | 'laugh'
  | 'shocked'
  | 'love'
  | 'wave';

function normalizeMoodTag(rawTag: string): MascotState | undefined {
  const t = rawTag.trim().toLowerCase();
  if (t === 'happy') return 'happy';
  if (t === 'laugh' || t === 'haha') return 'laugh';
  if (t === 'blush' || t === 'blushing' || t === 'salting') return 'blush';
  if (t === 'love' || t === 'heart') return 'love';
  if (t === 'sad' || t === 'apologetic' || t === 'cry') return 'sad';
  if (t === 'angry' || t === 'mad') return 'angry';
  if (t === 'shocked' || t === 'surprised' || t === 'kaget') return 'shocked';
  if (t === 'wave' || t === 'greet') return 'wave';
  return undefined;
}

function extractMoodAndCleanText(rawText: string): {
  mood?: MascotState;
  cleanText: string;
} {
  if (!rawText) return { cleanText: '' };
  const match = rawText.match(/\[MOOD:\s*([a-zA-Z_]+)\s*\]/i);
  const mood = match ? normalizeMoodTag(match[1]) : undefined;
  let cleanText = rawText.replace(/\[MOOD:\s*[a-zA-Z_]+\s*\]\s*/gi, '');
  // Hide incomplete [MOOD:... prefix while streaming
  cleanText = cleanText.replace(/\[M(?:O(?:O(?:D(?::[\sa-zA-Z_]*)?)?)?)?$/i, '');
  return { mood, cleanText: cleanText.trimStart() };
}

function detectMascotMoodFromText(text: string): MascotState {
  if (!text) return 'idle';
  const lower = text.toLowerCase();
  if (/[😍🥰❤️💕💖]/.test(text) || /\b(sayang|cinta|kagum banget)\b/.test(lower)) {
    return 'love';
  }
  if (/[😲😱🤯😮]/.test(text) || /\b(kaget|wah serius|astaga)\b/.test(lower)) {
    return 'shocked';
  }
  if (/[😠😡😤]/.test(text) || /\b(kesal|marah|tegas)\b/.test(lower)) {
    return 'angry';
  }
  if (
    /[😅🤭🫣😊😳]/.test(text) ||
    /\b(blushing|salting|malu|tersipu|hehe)\b/.test(lower)
  ) {
    return 'blush';
  }
  if (
    /[🙏🥺😢😭😔😞]/.test(text) ||
    /\b(maaf|mohon maaf|khilaf|sedih|baper)\b/.test(lower)
  ) {
    return 'sad';
  }
  if (/[😂🤣😆]/.test(text) || /\b(wkwk|haha)\b/.test(lower)) {
    return 'laugh';
  }
  if (
    /[🥳🤩😄😁🎉👏✨]/.test(text) ||
    /\b(alhamdulillah|mantap|hebat|luar biasa|semangat|selamat)\b/.test(lower)
  ) {
    return 'happy';
  }
  if (
    /[👋]/.test(text) ||
    /\b(halo|hai|ahlan|assalamu'alaikum|wa'alaikumussalam|selamat datang)\b/.test(lower) ||
    text.includes('أهلاً')
  ) {
    return 'wave';
  }
  return 'idle';
}

interface UpsertAction {
  action: 'upsert_data';
  targetModule: string;
  studentId?: string;
  santriName?: string;
  fields: Record<string, unknown>;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  mood?: MascotState;
  attachmentName?: string;
  upsertAction?: UpsertAction | null;
  isError?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

interface AttachmentPayload {
  name: string;
  mimeType: string;
  base64?: string;
  textContent?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function extractUpsertAction(rawText: string): {
  cleanText: string;
  upsertAction: UpsertAction | null;
} {
  const regex = /```json\s*([\s\S]*?)```/i;
  const match = rawText.match(regex);
  if (!match) {
    return { cleanText: rawText, upsertAction: null };
  }
  try {
    const parsed = JSON.parse(match[1].trim()) as UpsertAction;
    if (parsed && parsed.action === 'upsert_data' && parsed.fields) {
      const cleanText = rawText.replace(regex, '').trim();
      return { cleanText, upsertAction: parsed };
    }
  } catch {
    // ignore incomplete JSON while streaming
  }
  return { cleanText: rawText, upsertAction: null };
}

function SawaMascot3D({
  state: rawState = 'idle',
  expression,
  size = 42
}: {
  state?: MascotState;
  expression?: MascotState;
  size?: number;
}) {
  const state = expression ?? rawState;
  const uid = useId().replace(/:/g, '');
  const animClass = `sawa-anim-${state === 'scanning' ? 'thinking' : state}`;

  const handLeftCls =
    state === 'success' || state === 'happy' || state === 'laugh'
      ? 'sawa-part-hand-l-wave'
      : state === 'speaking'
        ? 'sawa-part-hand-l-speak'
        : state === 'thinking' || state === 'scanning'
          ? '-translate-y-1.5 -rotate-6 transition-transform duration-300'
          : 'sawa-part-hand-l-idle';

  const handRightCls =
    state === 'wave'
      ? 'sawa-part-hand-r-friendly-wave'
      : state === 'success' || state === 'happy' || state === 'laugh'
        ? 'sawa-part-hand-r-wave'
        : state === 'speaking'
          ? 'sawa-part-hand-r-speak'
          : state === 'thinking' || state === 'scanning'
            ? '-translate-y-1.5 rotate-6 transition-transform duration-300'
            : 'sawa-part-hand-r-idle';

  const headTransform =
    state === 'listening'
      ? 'rotate(5 60 56)'
      : state === 'wave'
        ? 'rotate(-6 60 56)'
        : state === 'blush' || state === 'blushing'
          ? 'rotate(5 60 56)'
          : state === 'sad' || state === 'apologetic'
            ? 'translate(0, 3) rotate(-4 60 56)'
            : state === 'shocked'
              ? 'translate(0, -2)'
              : state === 'thinking' || state === 'scanning'
                ? 'translate(0, 1.5)'
                : undefined;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-300 [transform:perspective(600px)_rotateX(2deg)] hover:[transform:perspective(600px)_rotateX(5deg)_rotateY(-6deg)] ${animClass}`}
    >
      <svg
        width={size}
        height={Math.round(size * 1.125)}
        viewBox="0 0 120 135"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="overflow-visible shrink-0 drop-shadow-[0_6px_10px_rgba(2,44,34,0.18)]"
      >
        <defs>
          <radialGradient id={`shadow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`headSilver-${uid}`} cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </radialGradient>
          <linearGradient id={`peciNavy-${uid}`} x1="28" y1="6" x2="92" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="55%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id={`gold-${uid}`} x1="25" y1="24" x2="95" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <radialGradient id={`torsoEmerald-${uid}`} cx="38%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="45%" stopColor="#065F46" />
            <stop offset="100%" stopColor="#022C22" />
          </radialGradient>
          <linearGradient id={`visor-${uid}`} x1="30" y1="36" x2="90" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id={`handWhite-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>

        <g className="sawa-part-shadow">
          <ellipse cx="60" cy="126" rx="34" ry="6.5" fill={`url(#shadow-${uid})`} />
        </g>

        <g className={handLeftCls}>
          <rect
            x="11"
            y="85"
            width="13"
            height="24"
            rx="6.5"
            fill={`url(#handWhite-${uid})`}
            stroke="#94A3B8"
            strokeWidth="1.2"
            transform="rotate(10 17 97)"
          />
        </g>

        <g className={handRightCls}>
          <rect
            x="96"
            y="85"
            width="13"
            height="24"
            rx="6.5"
            fill={`url(#handWhite-${uid})`}
            stroke="#94A3B8"
            strokeWidth="1.2"
            transform="rotate(-10 102 97)"
          />
        </g>

        <g>
          <rect
            x="28"
            y="78"
            width="64"
            height="42"
            rx="20"
            fill={`url(#torsoEmerald-${uid})`}
            stroke="#022C22"
            strokeWidth="1.5"
          />
          <ellipse cx="47" cy="86" rx="14" ry="3.5" fill="#FFFFFF" fillOpacity="0.24" />
          <path
            d="M44 78.5L60 88L76 78.5L73 76.5L60 84L47 76.5L44 78.5Z"
            fill={`url(#gold-${uid})`}
            stroke="#78350F"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="92" r="2.2" fill={`url(#gold-${uid})`} />
          <circle cx="60" cy="99" r="2.2" fill={`url(#gold-${uid})`} />
          <circle cx="60" cy="106" r="2.2" fill={`url(#gold-${uid})`} />
          <circle cx="60" cy="113" r="2.2" fill={`url(#gold-${uid})`} />
          <circle cx="76" cy="95" r="4.5" fill={`url(#gold-${uid})`} stroke="#78350F" strokeWidth="0.8" />
          <circle cx="76" cy="95" r="2" fill="#065F46" />
        </g>

        <g transform={headTransform}>
          <rect
            x="16"
            y="47"
            width="7"
            height="16"
            rx="3.5"
            fill={state === 'listening' ? '#10B981' : '#94A3B8'}
            stroke="#475569"
            strokeWidth="1"
            className={state === 'listening' ? 'animate-pulse' : ''}
          />
          <rect
            x="97"
            y="47"
            width="7"
            height="16"
            rx="3.5"
            fill={state === 'listening' ? '#10B981' : '#94A3B8'}
            stroke="#475569"
            strokeWidth="1"
            className={state === 'listening' ? 'animate-pulse' : ''}
          />

          <rect
            x="22"
            y="26"
            width="76"
            height="56"
            rx="26"
            fill={`url(#headSilver-${uid})`}
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
          <ellipse cx="44" cy="34" rx="16" ry="4" fill="#FFFFFF" fillOpacity="0.7" />

          <path
            d="M30 29C30 14 36 8 60 8C84 8 90 14 90 29H30Z"
            fill={`url(#peciNavy-${uid})`}
            stroke="#020617"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M38 14C46 11 74 11 82 14" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="30" y="25.5" width="60" height="4" rx="1.8" fill={`url(#gold-${uid})`} />
          <circle cx="60" cy="18.5" r="4.8" fill={`url(#gold-${uid})`} stroke="#020617" strokeWidth="1" />
          <circle cx="60" cy="18.5" r="2.5" fill="#10B981" />

          <rect
            x="31"
            y="37"
            width="58"
            height="37"
            rx="14"
            fill={`url(#visor-${uid})`}
            stroke="#334155"
            strokeWidth="1.4"
          />
          <path
            d="M37 41.5C38 40 41 39.5 44 39.5H72"
            stroke="#FFFFFF"
            strokeOpacity="0.25"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          <ellipse
            cx="39"
            cy="61"
            rx={state === 'blush' || state === 'blushing' || state === 'love' ? '7.5' : '4.2'}
            ry={state === 'blush' || state === 'blushing' || state === 'love' ? '4' : '2.2'}
            fill="#FB7185"
            fillOpacity={state === 'blush' || state === 'blushing' || state === 'love' ? '0.88' : '0.35'}
          />
          <ellipse
            cx="81"
            cy="61"
            rx={state === 'blush' || state === 'blushing' || state === 'love' ? '7.5' : '4.2'}
            ry={state === 'blush' || state === 'blushing' || state === 'love' ? '4' : '2.2'}
            fill="#FB7185"
            fillOpacity={state === 'blush' || state === 'blushing' || state === 'love' ? '0.88' : '0.35'}
          />

          <g
            className={
              state === 'thinking' || state === 'scanning'
                ? 'sawa-part-eye-glance'
                : state === 'idle' || state === 'wave'
                  ? 'sawa-part-blink-35'
                  : ''
            }
          >
            {state === 'success' || state === 'happy' || state === 'laugh' ? (
              <>
                <path d="M40 55C42.5 47.5 49.5 47.5 52 55" stroke="#34D399" strokeWidth="3.8" strokeLinecap="round" />
                <path d="M68 55C70.5 47.5 77.5 47.5 80 55" stroke="#34D399" strokeWidth="3.8" strokeLinecap="round" />
              </>
            ) : state === 'love' ? (
              <>
                <path
                  d="M46 57.5C46 57.5 39.5 53.5 39.5 49.5C39.5 47.3 41.3 45.8 43.3 45.8C44.7 45.8 45.6 46.6 46 47.5C46.4 46.6 47.3 45.8 48.7 45.8C50.7 45.8 52.5 47.3 52.5 49.5C52.5 53.5 46 57.5 46 57.5Z"
                  fill="#FB7185"
                />
                <path
                  d="M74 57.5C74 57.5 67.5 53.5 67.5 49.5C67.5 47.3 69.3 45.8 71.3 45.8C72.7 45.8 73.6 46.6 74 47.5C74.4 46.6 75.3 45.8 76.7 45.8C78.7 45.8 80.5 47.3 80.5 49.5C80.5 53.5 74 57.5 74 57.5Z"
                  fill="#FB7185"
                />
              </>
            ) : state === 'blush' || state === 'blushing' ? (
              <>
                <path d="M40 49.5L49 52.5L40 55.5" stroke="#34D399" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M80 49.5L71 52.5L80 55.5" stroke="#34D399" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : state === 'sad' || state === 'apologetic' ? (
              <>
                <path d="M39 46.5L51 49.5" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M81 46.5L69 49.5" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="46" cy="53" r="4.5" fill="#6EE7B7" />
                <circle cx="44.6" cy="51.4" r="1.6" fill="#FFFFFF" />
                <circle cx="74" cy="53" r="4.5" fill="#6EE7B7" />
                <circle cx="72.6" cy="51.4" r="1.6" fill="#FFFFFF" />
                <path d="M44 58.5C44 58.5 41.5 62.5 41.5 64C41.5 65.4 42.6 66.5 44 66.5C45.4 66.5 46.5 65.4 46.5 64C46.5 62.5 44 58.5 44 58.5Z" fill="#38BDF8" />
                <path d="M76 58.5C76 58.5 73.5 62.5 73.5 64C73.5 65.4 74.6 66.5 76 66.5C77.4 66.5 78.5 65.4 78.5 64C78.5 62.5 76 58.5 76 58.5Z" fill="#38BDF8" />
              </>
            ) : state === 'angry' ? (
              <>
                <path d="M39 48.5L52 45.5" stroke="#F87171" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M81 48.5L68 45.5" stroke="#F87171" strokeWidth="2.8" strokeLinecap="round" />
                <circle cx="46" cy="53" r="4.8" fill="#EF4444" />
                <circle cx="46" cy="53" r="2" fill="#FDE047" />
                <circle cx="74" cy="53" r="4.8" fill="#EF4444" />
                <circle cx="74" cy="53" r="2" fill="#FDE047" />
              </>
            ) : state === 'shocked' ? (
              <>
                <circle cx="46" cy="52" r="6.5" fill="#FFFFFF" />
                <circle cx="46" cy="52" r="2.8" fill="#0F172A" />
                <circle cx="74" cy="52" r="6.5" fill="#FFFFFF" />
                <circle cx="74" cy="52" r="2.8" fill="#0F172A" />
              </>
            ) : state === 'error' ? (
              <>
                <circle cx="46" cy="53" r="4.5" fill="#FBBF24" />
                <circle cx="74" cy="53" r="4.5" fill="#FBBF24" />
              </>
            ) : state === 'scanning' ? (
              <rect x="38" y="51" width="44" height="4.5" rx="2.2" fill="#34D399" className="animate-pulse" />
            ) : (
              <>
                <circle cx="46" cy="52.5" r="4.6" fill={state === 'listening' ? '#6EE7B7' : '#34D399'} />
                <circle cx="44.4" cy="50.8" r="1.6" fill="#FFFFFF" />
                <circle cx="74" cy="52.5" r="4.6" fill={state === 'listening' ? '#6EE7B7' : '#34D399'} />
                <circle cx="72.4" cy="50.8" r="1.6" fill="#FFFFFF" />
              </>
            )}
          </g>

          <g className={state === 'speaking' ? 'sawa-part-mouth-speak' : ''}>
            {state === 'laugh' ? (
              <>
                <path d="M50 61.5H70C70 67.5 65.5 70 60 70C54.5 70 50 67.5 50 61.5Z" fill="#FBBF24" />
                <path d="M55 66.5C57 65 63 65 65 66.5C63.5 68.5 56.5 68.5 55 66.5Z" fill="#F87171" />
              </>
            ) : state === 'success' || state === 'happy' || state === 'love' ? (
              <path d="M50 62C54 68 66 68 70 62" stroke="#FBBF24" strokeWidth="3.2" strokeLinecap="round" />
            ) : state === 'blush' || state === 'blushing' ? (
              <path d="M53 63C56.5 66 63.5 66 67 63" stroke="#FCA5A5" strokeWidth="2.8" strokeLinecap="round" />
            ) : state === 'sad' || state === 'apologetic' ? (
              <path d="M53 67C56.5 62.5 63.5 62.5 67 67" stroke="#93C5FD" strokeWidth="2.8" strokeLinecap="round" />
            ) : state === 'angry' ? (
              <path d="M52 65.5L56 63L60 65.5L64 63L68 65.5" stroke="#F87171" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            ) : state === 'shocked' ? (
              <ellipse cx="60" cy="64.5" rx="4.2" ry="5.2" fill="#FBBF24" />
            ) : state === 'error' ? (
              <line x1="52" y1="64" x2="68" y2="64" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
            ) : state === 'speaking' ? (
              <rect x="52" y="60.5" width="16" height="6" rx="3" fill="#34D399" />
            ) : state === 'listening' ? (
              <circle cx="60" cy="63.5" r="3" fill="#FBBF24" />
            ) : state === 'thinking' ? (
              <path d="M53 63.5H67" stroke="#E2E8F0" strokeWidth="2.6" strokeLinecap="round" />
            ) : (
              <path d="M52 62.5C55 66 65 66 68 62.5" stroke="#E2E8F0" strokeWidth="2.8" strokeLinecap="round" />
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}

export function SawaBotFloating() {
  const pathname = usePathname() || '';
  const router = useRouter();
  const { showToast } = useToast();
  const isLoginRoute = pathname.endsWith('/login');

  const roleProfile = useMemo(() => getSawaBotRoleProfile(pathname), [pathname]);
  const storageKey = `sawa_bot_sessions_v1_${roleProfile.role}`;

  const [activeUser, setActiveUser] = useState<{
    userName?: string;
    userRole?: string;
    userRoleLabel?: string;
  }>({});
  const [savedTargets, setSavedTargets] = useState<
    Record<
      string,
      {
        targetModule: string;
        studentId: string;
        fields: Record<string, unknown>;
      }
    >
  >({});
  const [voiceSavedTarget, setVoiceSavedTarget] = useState<{
    targetModule: string;
    studentId: string;
    fields: Record<string, unknown>;
  } | null>(null);

  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [activeTab, setActiveTab] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [modalInput, setModalInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [mascotState, setMascotState] = useState<MascotState>('idle');
  const [attachment, setAttachment] = useState<AttachmentPayload | null>(null);
  const [lastFailedRequest, setLastFailedRequest] = useState<{
    text: string;
    attachment: AttachmentPayload | null;
  } | null>(null);
  const [appliedMsgId, setAppliedMsgId] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Voice Call State
  const [voiceCallOpen, setVoiceCallOpen] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [micMuted, setMicMuted] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceReply, setVoiceReply] = useState('');
  const [voiceUpsertAction, setVoiceUpsertAction] = useState<UpsertAction | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const voiceActiveRef = useRef(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!emojiOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
        setEmojiOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEmojiOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [emojiOpen]);

  const handleInsertEmoji = (emojiData: { emoji: string }) => {
    const el = textareaRef.current;
    const emoji = emojiData.emoji;
    if (!el) {
      setModalInput(prev => prev + emoji);
      return;
    }
    const start = el.selectionStart ?? modalInput.length;
    const end = el.selectionEnd ?? modalInput.length;
    const nextValue = modalInput.slice(0, start) + emoji + modalInput.slice(end);
    setModalInput(nextValue);
    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + emoji.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  useEffect(() => {
    if (!voiceCallOpen) {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => setCallSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, [voiceCallOpen]);

  // Collapse sidebar automatically on small screens
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, []);

  // Load sessions per active role from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? (JSON.parse(raw) as ChatSession[]) : [];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setSessions(parsed);
        setActiveSessionId(parsed[0].id);
        setMessages(parsed[0].messages);
      } else {
        const freshId = `ses-${Date.now().toString(36)}`;
        setSessions([]);
        setActiveSessionId(freshId);
        setMessages([]);
      }
    } catch {
      const freshId = `ses-${Date.now().toString(36)}`;
      setSessions([]);
      setActiveSessionId(freshId);
      setMessages([]);
    }
    setAppliedMsgId(null);
    setLastFailedRequest(null);
    setMascotState('idle');
  }, [storageKey]);

  const persistSessionMessages = useCallback(
    (sessId: string, nextMsgs: ChatMessage[]) => {
      if (typeof window === 'undefined' || nextMsgs.length === 0) return;
      const firstUser = nextMsgs.find(m => m.role === 'user');
      if (!firstUser) return;

      const rawTitle = firstUser.text.split('\n')[0].trim();
      const title = rawTitle.length > 36 ? `${rawTitle.slice(0, 36)}...` : rawTitle;

      setSessions(prev => {
        const exists = prev.some(s => s.id === sessId);
        const updatedSession: ChatSession = {
          id: sessId,
          title,
          messages: nextMsgs,
          updatedAt: new Date().toISOString()
        };
        const nextList = exists
          ? prev.map(s => (s.id === sessId ? updatedSession : s))
          : [updatedSession, ...prev];
        localStorage.setItem(storageKey, JSON.stringify(nextList.slice(0, 30)));
        return nextList;
      });
    },
    [storageKey]
  );

  const refreshStudents = useCallback(() => {
    if (roleProfile.role === 'wali') {
      const waliSession = getWaliSession();
      const ownStudents = getWaliAuthorizedStudents(waliSession);
      setStudents(ownStudents);
      setSelectedStudentId(
        prev => waliSession?.activeStudentId || prev || ownStudents[0]?.id || ''
      );
      setActiveUser({
        userName: waliSession?.parentName,
        userRole: 'Wali Santri'
      });
    } else if (roleProfile.role === 'public') {
      setStudents([]);
      setSelectedStudentId('');
      setActiveUser({ userRole: 'Pengunjung' });
    } else {
      const opSession = getOperatorSession();
      const rawList = listStudents();
      const list =
        roleProfile.role === 'siakad'
          ? filterStudentsForSession(rawList, opSession)
          : rawList;
      setStudents(list);
      setSelectedStudentId(prev =>
        list.some(s => s.id === prev) ? prev : list[0]?.id || ''
      );
      if (roleProfile.role === 'siakad') {
        const siakadRoleKey = normalizeSiakadRole(opSession);
        setActiveUser({
          userName: opSession?.name,
          userRole: siakadRoleKey,
          userRoleLabel: getSiakadRoleLabel(siakadRoleKey)
        });
      } else {
        setActiveUser({
          userName: opSession?.name,
          userRole: opSession?.role,
          userRoleLabel: opSession?.role
        });
      }
    }
  }, [roleProfile.role]);

  useEffect(() => {
    refreshStudents();
  }, [pathname, refreshStudents]);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ studentId?: string; tab?: string }>;
      if (custom.detail?.studentId) setSelectedStudentId(custom.detail.studentId);
      if (custom.detail?.tab !== undefined) setActiveTab(custom.detail.tab);
    };
    const waliHandler = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail) setSelectedStudentId(custom.detail);
    };
    const openHandler = () => setModalOpen(true);

    window.addEventListener('sawa-bot-context', handler);
    window.addEventListener('sawa-wali-student-changed', waliHandler);
    window.addEventListener('sawa-bot-open', openHandler);
    window.addEventListener('sawa-session-changed', refreshStudents);
    return () => {
      window.removeEventListener('sawa-bot-context', handler);
      window.removeEventListener('sawa-wali-student-changed', waliHandler);
      window.removeEventListener('sawa-bot-open', openHandler);
      window.removeEventListener('sawa-session-changed', refreshStudents);
    };
  }, [refreshStudents]);

  useEffect(() => {
    if (modalOpen) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, modalOpen, streaming]);

  // Auto-resize textarea height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [modalInput]);

  const activeStudent = useMemo(
    () => students.find(s => s.id === selectedStudentId) || students[0] || null,
    [students, selectedStudentId]
  );

  const ctx = useMemo(
    () => ({
      pathname,
      activeTab,
      activeStudent,
      totalStudents: students.length
    }),
    [pathname, activeTab, activeStudent, students.length]
  );

  const hint = useMemo(() => getSawaBotContextHint(ctx), [ctx]);

  const stopVoiceCall = useCallback(() => {
    voiceActiveRef.current = false;
    setVoiceCallOpen(false);
    setMascotState('idle');
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    return () => {
      stopVoiceCall();
    };
  }, [stopVoiceCall]);

  if (isLoginRoute) return null;

  const handleNewChat = () => {
    if (streaming) return;
    const freshId = `ses-${Date.now().toString(36)}`;
    setActiveSessionId(freshId);
    setMessages([]);
    setAttachment(null);
    setLastFailedRequest(null);
    setAppliedMsgId(null);
    setMascotState('idle');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleSelectSession = (sess: ChatSession) => {
    if (streaming) return;
    setActiveSessionId(sess.id);
    setMessages(sess.messages);
    setLastFailedRequest(null);
    setMascotState('idle');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleDeleteSession = (e: React.MouseEvent, sessId: string) => {
    e.stopPropagation();
    const next = sessions.filter(s => s.id !== sessId);
    setSessions(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify(next));
    }
    if (activeSessionId === sessId) {
      if (next.length > 0) {
        setActiveSessionId(next[0].id);
        setMessages(next[0].messages);
      } else {
        setActiveSessionId(`ses-${Date.now().toString(36)}`);
        setMessages([]);
      }
    }
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast('Ukuran lampiran maksimal 4 MB.', 'error');
      return;
    }

    const isCsv =
      file.name.toLowerCase().endsWith('.csv') ||
      file.type === 'text/csv' ||
      file.type === 'text/plain';

    const reader = new FileReader();
    reader.onload = () => {
      if (isCsv) {
        setAttachment({
          name: file.name,
          mimeType: 'text/csv',
          textContent: String(reader.result || '').slice(0, 12000)
        });
      } else {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        setAttachment({
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          base64
        });
      }
    };

    if (isCsv) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const resolveSubjectName = (rawName: string, existing: StudentGradeItem[]): string => {
    const norm = rawName.trim().toLowerCase().replace(/\./g, '');
    const synonymMap: Array<[RegExp, string]> = [
      [/^(pai|agama|pendidikan agama islam|aqidah|akhlak|fikih)$/, 'Pendidikan Agama Islam (Aqidah, Akhlak, Fikih)'],
      [/^(ppkn|pkn|pancasila|pendidikan pancasila)$/, 'Pendidikan Pancasila'],
      [/^(b\s*inggris|bahasa inggris|inggris|english)$/, 'Bahasa Inggris'],
      [/^(b\s*indonesia|bahasa indonesia|indonesia|bindo)$/, 'Bahasa Indonesia'],
      [/^(b\s*arab|bahasa arab|arab)$/, 'Bahasa Arab'],
      [/^(mtk|matematika|math)$/, 'Matematika'],
      [/^(pjok|penjas|olahraga|pendidikan jasmani.*)$/, 'Pendidikan Jasmani dan Olahraga (PJOK)'],
      [/^(tahfidz|tahfizh|quran|al-qur'?an|tahfidz al-qur'?an)$/, "Tahfidz Al-Qur'an"],
      [/^(iqro|iqra)$/, 'Iqro'],
      [/^(matan|tuhfatul athfal|matan tuhfatul athfal)$/, 'Matan Tuhfatul Athfal'],
      [/^(do'?a|adab|do'?a dan adab)$/, "Do'a dan Adab"],
      [/^(tarbiyah|hadis|hadits|tarbiyah.*)$/, 'Tarbiyah (Hadis 1–8)'],
      [/^(seni|seni rupa|sbdp)$/, 'Seni Rupa'],
      [/^(steam|life skill|life skill \/ steam|ipas|sains)$/, 'Life Skill / STEAM']
    ];
    for (const [re, canonical] of synonymMap) {
      if (re.test(norm)) return canonical;
    }
    const existingMatch = existing.find(g => g.subject.toLowerCase() === rawName.trim().toLowerCase());
    if (existingMatch) return existingMatch.subject;
    const sdMatch = SD_SAWA_SUBJECTS.find(s => s.toLowerCase().includes(norm));
    return sdMatch || rawName.trim();
  };

  const applyUpsertAction = (action: UpsertAction, msgId?: string) => {
    const role: SawaBotRole = roleProfile.role;
    if (role === 'public') {
      showToast('Mode publik tidak memiliki izin mengubah data.', 'error');
      return;
    }

    const f = action.fields || {};
    const requestedName = String(f.namaLengkap || action.santriName || '').trim();

    const matchedExisting = students.find(
      s =>
        (action.studentId && (s.id === action.studentId || s.nis === action.studentId)) ||
        (requestedName && s.namaLengkap.toLowerCase() === requestedName.toLowerCase()) ||
        (action.santriName &&
          s.namaLengkap.toLowerCase().includes(action.santriName.toLowerCase()))
    );

    const isCreatingNewPendataan =
      role === 'pendataan' && !matchedExisting && Boolean(requestedName);

    const target: StudentRecord | null = isCreatingNewPendataan
      ? {
          id: '',
          nis: '',
          nisn: String(f.nisn || ''),
          nik: String(f.nik || ''),
          noKk: String(f.noKk || '6309000000000000'),
          namaLengkap: requestedName,
          namaPanggilan: String(f.namaPanggilan || requestedName.split(' ')[0] || ''),
          tempatLahir: String(f.tempatLahir || 'Tabalong'),
          tanggalLahir: String(f.tanggalLahir || ''),
          jenisKelamin:
            String(f.jenisKelamin || '').toLowerCase().includes('perempuan')
              ? 'Perempuan'
              : 'Laki-laki',
          anakKe: 1,
          jumlahSaudara: 1,
          rtRw: '',
          kelurahan: '',
          kecamatan: 'Murung Pudak',
          alamatLengkap: String(f.alamatLengkap || ''),
          tinggiBadan: '',
          beratBadan: '',
          absensi: { sakit: 0, izin: 0, alpha: 0 },
          namaAyah: String(f.namaAyah || ''),
          nikAyah: '',
          pendidikanAyah: '',
          pekerjaanAyah: String(f.pekerjaanAyah || ''),
          penghasilanAyah: '',
          waAyah: String(f.waAyah ?? f.noWaAyah ?? ''),
          namaIbu: String(f.namaIbu || ''),
          nikIbu: '',
          pendidikanIbu: '',
          pekerjaanIbu: String(f.pekerjaanIbu || ''),
          waIbu: String(f.waIbu ?? f.noWaIbu ?? ''),
          namaWali: '',
          hubunganWali: '',
          waWali: '',
          emailWali: String(f.emailWali ?? f.email ?? '').trim().toLowerCase(),
          jenjang: (String(f.jenjang || 'SD SAWA ISC') as JenjangPendidikan),
          kelasNama: String(f.kelasNama || '1 SD "Abu Bakr"'),
          fase: 'Fase A',
          waliKelas: 'Tri Puspitasari',
          tahunMasuk: '2026',
          asalSekolah: '',
          capaianTahfidz: '',
          catatanTahfidz: '',
          semesterLabel: 'Sem. Ganjil 2026/2027',
          grades: SD_SAWA_SUBJECTS.map(subject => ({ subject, score: 80 })),
          teacherReflection: '',
          status: 'Aktif',
          documents: {},
          updatedAt: new Date().toISOString()
        }
      : matchedExisting || activeStudent;

    if (!target) {
      showToast('Santri target tidak ditemukan atau tidak diizinkan.', 'error');
      return;
    }

    let updated: StudentRecord = { ...target };

    if (role === 'wali') {
      const parentText = String(
        f.tanggapanOrangTua || f.refleksiOrangTua || ''
      ).trim();
      if (!parentText) {
        showToast('Tidak ada teks Refleksi Orang Tua yang valid.', 'error');
        return;
      }
      updated = {
        ...target,
        tkAssessment: {
          ...(target.tkAssessment || createDefaultTkAssessment(false)),
          tanggapanOrangTua: parentText
        }
      };
    } else if (role === 'siakad') {
      const tk = target.tkAssessment || createDefaultTkAssessment(false);
      // Merge subject scores if provided (scores or nilaiMapel)
      let nextGrades = [...(target.grades || [])];
      const rawScores = f.scores ?? f.nilaiMapel;
      if (rawScores && typeof rawScores === 'object') {
        if (Array.isArray(rawScores)) {
          for (const item of rawScores as Array<{ subject?: string; score?: number }>) {
            if (!item?.subject) continue;
            const resolved = resolveSubjectName(item.subject, nextGrades);
            const numScore = Math.max(0, Math.min(100, Number(item.score) || 0));
            const idx = nextGrades.findIndex(
              g => g.subject.toLowerCase() === resolved.toLowerCase()
            );
            if (idx >= 0) {
              nextGrades[idx] = { ...nextGrades[idx], score: numScore };
            } else {
              nextGrades.push({ subject: resolved, score: numScore });
            }
          }
        } else {
          for (const [subj, val] of Object.entries(rawScores as Record<string, unknown>)) {
            const resolved = resolveSubjectName(subj, nextGrades);
            const numScore = Math.max(0, Math.min(100, Number(val) || 0));
            const idx = nextGrades.findIndex(
              g => g.subject.toLowerCase() === resolved.toLowerCase()
            );
            if (idx >= 0) {
              nextGrades[idx] = { ...nextGrades[idx], score: numScore };
            } else {
              nextGrades.push({ subject: resolved, score: numScore });
            }
          }
        }
      }

      updated = {
        ...target,
        grades: nextGrades,
        ...(f.capaianTahfidz !== undefined
          ? { capaianTahfidz: String(f.capaianTahfidz) }
          : {}),
        ...(f.catatanTahfidz !== undefined
          ? { catatanTahfidz: String(f.catatanTahfidz) }
          : {}),
        ...(f.tinggiBadan !== undefined
          ? { tinggiBadan: String(f.tinggiBadan) }
          : {}),
        ...(f.beratBadan !== undefined
          ? { beratBadan: String(f.beratBadan) }
          : {}),
        ...(f.teacherReflection !== undefined
          ? { teacherReflection: String(f.teacherReflection) }
          : {}),
        absensi: {
          sakit:
            f.sakit !== undefined ? Number(f.sakit) : target.absensi?.sakit ?? 0,
          izin:
            f.izin !== undefined ? Number(f.izin) : target.absensi?.izin ?? 0,
          alpha:
            f.alpha !== undefined ? Number(f.alpha) : target.absensi?.alpha ?? 0
        },
        tkAssessment: {
          ...tk,
          ...(f.iqroNarasi !== undefined
            ? { iqroNarasi: String(f.iqroNarasi) }
            : {}),
          ...(f.narasiAgamaBudiPekerti !== undefined
            ? { narasiAgamaBudiPekerti: String(f.narasiAgamaBudiPekerti) }
            : {}),
          ...(f.narasiJatiDiri !== undefined
            ? { narasiJatiDiri: String(f.narasiJatiDiri) }
            : {}),
          ...(f.narasiSteam !== undefined
            ? { narasiSteam: String(f.narasiSteam) }
            : {}),
          ...(f.narasiP5 !== undefined
            ? { narasiP5: String(f.narasiP5) }
            : {})
        }
      };
    } else if (role === 'pendataan') {
      const waAyahVal = f.waAyah ?? f.noWaAyah;
      const waIbuVal = f.waIbu ?? f.noWaIbu;
      const emailWaliVal = f.emailWali ?? f.email;
      updated = {
        ...target,
        ...(f.namaLengkap !== undefined ? { namaLengkap: String(f.namaLengkap) } : {}),
        ...(f.namaPanggilan !== undefined ? { namaPanggilan: String(f.namaPanggilan) } : {}),
        ...(f.nik !== undefined ? { nik: String(f.nik) } : {}),
        ...(f.nisn !== undefined ? { nisn: String(f.nisn) } : {}),
        ...(f.tempatLahir !== undefined ? { tempatLahir: String(f.tempatLahir) } : {}),
        ...(f.tanggalLahir !== undefined ? { tanggalLahir: String(f.tanggalLahir) } : {}),
        ...(f.namaAyah !== undefined ? { namaAyah: String(f.namaAyah) } : {}),
        ...(f.pekerjaanAyah !== undefined ? { pekerjaanAyah: String(f.pekerjaanAyah) } : {}),
        ...(waAyahVal !== undefined ? { waAyah: String(waAyahVal) } : {}),
        ...(f.namaIbu !== undefined ? { namaIbu: String(f.namaIbu) } : {}),
        ...(f.pekerjaanIbu !== undefined ? { pekerjaanIbu: String(f.pekerjaanIbu) } : {}),
        ...(waIbuVal !== undefined ? { waIbu: String(waIbuVal) } : {}),
        ...(emailWaliVal !== undefined
          ? { emailWali: String(emailWaliVal).trim().toLowerCase() }
          : {}),
        ...(f.alamatLengkap !== undefined ? { alamatLengkap: String(f.alamatLengkap) } : {})
      };
    }

    const savedRecord = upsertStudent(updated);
    refreshStudents();
    const targetInfo = {
      targetModule: action.targetModule || role,
      studentId: savedRecord.id,
      fields: f
    };
    if (msgId) {
      setAppliedMsgId(msgId);
      setSavedTargets(prev => ({ ...prev, [msgId]: targetInfo }));
    } else {
      setVoiceSavedTarget(targetInfo);
    }
    setMascotState('success');
    window.dispatchEvent(new CustomEvent('sawa-data-updated'));
    showToast(`Data ${updated.namaLengkap} berhasil disimpan.`, 'success');
  };

  const handleInspectSavedData = (info: {
    targetModule: string;
    studentId: string;
    fields: Record<string, unknown>;
  }) => {
    stopVoiceCall();
    setModalOpen(false);
    setSelectedStudentId(info.studentId);

    if (info.targetModule === 'wali') {
      window.dispatchEvent(
        new CustomEvent('sawa-wali-student-changed', { detail: info.studentId })
      );
      window.dispatchEvent(
        new CustomEvent('sawa-wali-tab-changed', { detail: 'rapor' })
      );
      if (!pathname.startsWith('/wali')) {
        router.push('/wali');
      }
      return;
    }

    if (info.targetModule === 'pendataan') {
      router.push(`/pendataan/siswa/${info.studentId}`);
      return;
    }

    // SIAKAD
    const hasGradesOrNarasi =
      Boolean(info.fields.scores || info.fields.nilaiMapel || info.fields.iqroNarasi || info.fields.narasiP5);
    if (hasGradesOrNarasi) {
      router.push('/siakad/penilaian');
    } else if (info.fields.teacherReflection) {
      router.push(`/siakad/rapor/${info.studentId}`);
    } else {
      router.push('/siakad/penilaian');
    }
  };

  const sendToAssistant = async (
    promptText: string,
    overrideAttachment?: AttachmentPayload | null,
    isRetry = false
  ) => {
    const q = promptText.trim();
    if (!q || streaming) return;

    const currentAttachment =
      overrideAttachment !== undefined ? overrideAttachment : attachment;
    const promptWithCsv = currentAttachment?.textContent
      ? `${q}\n\n[Isi File ${currentAttachment.name}]:\n${currentAttachment.textContent}`
      : q;

    const apiAttachment = currentAttachment?.base64
      ? {
          name: currentAttachment.name,
          mimeType: currentAttachment.mimeType,
          base64: currentAttachment.base64
        }
      : null;

    const botId = `b-${Date.now() + 1}`;
    let nextHistory: ChatMessage[];

    if (isRetry) {
      const cleaned = messages.filter(m => !m.isError);
      nextHistory = cleaned;
      setMessages([...cleaned, { id: botId, role: 'bot', text: '' }]);
    } else {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: promptWithCsv,
        attachmentName: currentAttachment?.name
      };
      nextHistory = [...messages, userMsg];
      setMessages([...nextHistory, { id: botId, role: 'bot', text: '' }]);
      setModalInput('');
      setAttachment(null);
    }

    setLastFailedRequest(null);
    setStreaming(true);
    setMascotState(apiAttachment ? 'scanning' : 'thinking');

    const FRIENDLY_BUSY_MSG =
      'SAWA Bot sedang melayani banyak permintaan. Silakan klik Coba Lagi sebentar lagi.';

    try {
      const res = await fetch('/api/sawa-bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter(m => !m.isError)
            .map(m => ({ role: m.role, text: m.text })),
          pathname,
          activeTab,
          activeStudent,
          attachment: apiAttachment,
          userName: activeUser.userName,
          userRole: activeUser.userRole
        })
      });

      if (!res.ok || !res.body) {
        let errMsg = FRIENDLY_BUSY_MSG;
        try {
          const errJson = (await res.json()) as { error?: string };
          if (
            errJson?.error &&
            !errJson.error.trim().startsWith('{') &&
            !errJson.error.includes('"code"')
          ) {
            errMsg = errJson.error;
          }
        } catch {
          // keep friendly busy message
        }
        setMascotState('error');
        setLastFailedRequest({ text: q, attachment: currentAttachment });
        setMessages(prev =>
          prev.map(m =>
            m.id === botId ? { ...m, text: errMsg, isError: true } : m
          )
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let finalMsgs: ChatMessage[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        const { mood: parsedMood, cleanText: strippedMoodText } =
          extractMoodAndCleanText(accumulated);
        const { cleanText, upsertAction } = extractUpsertAction(strippedMoodText);
        setMessages(prev => {
          finalMsgs = prev.map(m =>
            m.id === botId
              ? { ...m, text: cleanText, mood: parsedMood, upsertAction }
              : m
          );
          return finalMsgs;
        });
      }

      const trailing = decoder.decode();
      if (trailing) {
        accumulated += trailing;
        const { mood: parsedMood, cleanText: strippedMoodText } =
          extractMoodAndCleanText(accumulated);
        const { cleanText, upsertAction } = extractUpsertAction(strippedMoodText);
        setMessages(prev => {
          finalMsgs = prev.map(m =>
            m.id === botId
              ? { ...m, text: cleanText, mood: parsedMood, upsertAction }
              : m
          );
          return finalMsgs;
        });
      }

      if (!accumulated.trim()) {
        setMascotState('error');
        setLastFailedRequest({ text: q, attachment: currentAttachment });
        setMessages(prev =>
          prev.map(m =>
            m.id === botId
              ? { ...m, text: FRIENDLY_BUSY_MSG, isError: true }
              : m
          )
        );
      } else {
        const { mood: parsedMood, cleanText: strippedMoodText } =
          extractMoodAndCleanText(accumulated);
        const finalMood =
          parsedMood || detectMascotMoodFromText(strippedMoodText);
        setMascotState(finalMood === 'idle' ? 'success' : finalMood);
        if (finalMsgs.length > 0) {
          persistSessionMessages(activeSessionId, finalMsgs);
        }
      }
    } catch {
      setMascotState('error');
      setLastFailedRequest({ text: q, attachment: currentAttachment });
      setMessages(prev =>
        prev.map(m =>
          m.id === botId
            ? {
                ...m,
                text: 'Koneksi ke SAWA Bot terganggu. Silakan klik Coba Lagi sebentar lagi.',
                isError: true
              }
            : m
        )
      );
    } finally {
      setStreaming(false);
    }
  };

  // Voice Call Engine (Web Speech API)
  const startListeningLoop = () => {
    if (!voiceActiveRef.current || micMuted) return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Browser ini belum mendukung pengenalan suara (Web Speech API).', 'error');
      stopVoiceCall();
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'id-ID';
    rec.interimResults = false;
    rec.continuous = false;
    recognitionRef.current = rec;
    setMascotState('listening');

    rec.onresult = async event => {
      const spoken = event.results?.[0]?.[0]?.transcript?.trim();
      if (!spoken || !voiceActiveRef.current) return;
      setVoiceTranscript(spoken);
      setMascotState('thinking');

      try {
        const res = await fetch('/api/sawa-bot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [{ role: 'user', text: spoken }],
            pathname,
            activeTab,
            activeStudent,
            userName: activeUser.userName,
            userRole: activeUser.userRole
          })
        });
        if (!res.ok || !res.body) {
          setMascotState('error');
          setVoiceReply('SAWA Bot sedang sibuk. Silakan ucapkan ulang sebentar lagi.');
          return;
        }
        const raw = await res.text();
        const { cleanText, upsertAction } = extractUpsertAction(raw);
        setVoiceReply(cleanText);
        setVoiceUpsertAction(upsertAction);

        if ('speechSynthesis' in window && voiceActiveRef.current) {
          setMascotState('speaking');
          const utter = new SpeechSynthesisUtterance(cleanText.replace(/[*_`#]/g, ''));
          utter.lang = 'id-ID';
          utter.rate = 1.05;
          utter.onend = () => {
            if (voiceActiveRef.current && !micMuted) {
              startListeningLoop();
            } else {
              setMascotState('idle');
            }
          };
          window.speechSynthesis.speak(utter);
        } else {
          setMascotState('idle');
        }
      } catch {
        setMascotState('error');
      }
    };

    rec.onerror = () => {
      if (voiceActiveRef.current && !micMuted) {
        setMascotState('idle');
      }
    };

    rec.onend = () => {};

    try {
      rec.start();
    } catch {
      // ignore
    }
  };

  const startVoiceCall = () => {
    voiceActiveRef.current = true;
    setVoiceCallOpen(true);
    setMicMuted(false);
    setVoiceTranscript('');
    setVoiceReply('');
    setVoiceUpsertAction(null);
    startListeningLoop();
  };

  const toggleMicMute = () => {
    const nextMuted = !micMuted;
    setMicMuted(nextMuted);
    if (nextMuted) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setMascotState('idle');
    } else {
      startListeningLoop();
    }
  };

  return (
    <>
      {/* Compact Floating Pill Button */}
      <div className="fixed bottom-4 right-4 z-40 no-print">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-label="Buka Chat SAWA Bot"
          className="flex items-center gap-2.5 bg-white border border-[#E2E8F0] hover:border-[#0F5132] rounded-full p-1.5 sm:pl-2 sm:pr-4 sm:py-1.5 shadow-sm transition-colors"
        >
          <SawaMascot3D state={mascotState} size={40} />
          <div className="hidden sm:flex flex-col text-left leading-tight">
            <p className="text-xs font-bold text-[#0F172A]">SAWA Bot</p>
            <p className="text-[11px] text-[#0F5132] font-semibold">Buka Chat</p>
          </div>
        </button>
      </div>

      {/* Fullscreen Gemini-Style Workspace */}
      {modalOpen && (
        <div className="fixed inset-0 w-screen h-[100dvh] rounded-none z-50 bg-[#F8FAFC] flex overflow-hidden no-print">
          {/* Mobile Backdrop */}
          {sidebarOpen && (
            <div
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/40 z-20 lg:hidden"
              aria-hidden="true"
            />
          )}

          {/* Sidebar Kiri Riwayat Chat (#0B3B24) */}
          <aside
            className={`${
              sidebarOpen
                ? 'translate-x-0 w-64'
                : '-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden lg:border-0'
            } fixed lg:static inset-y-0 left-0 z-30 bg-[#0B3B24] text-white flex flex-col border-r border-white/15 transition-all duration-200 shrink-0`}
          >
            <div className="p-3.5 border-b border-white/15 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleNewChat}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Obrolan Baru</span>
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup sidebar"
                className="lg:hidden p-2 rounded-lg text-emerald-100 hover:bg-white/10"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200/75">
                Riwayat Chat
              </p>
              {sessions.length === 0 ? (
                <p className="px-2 py-4 text-xs text-emerald-100/60">
                  Belum ada riwayat obrolan.
                </p>
              ) : (
                sessions.map(sess => {
                  const active = sess.id === activeSessionId;
                  return (
                    <div
                      key={sess.id}
                      onClick={() => handleSelectSession(sess)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') handleSelectSession(sess);
                      }}
                      className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        active
                          ? 'bg-white/15 text-white font-semibold'
                          : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <MessageSquare className="w-3.5 h-3.5 shrink-0 text-amber-300" strokeWidth={1.5} />
                        <span className="truncate">{sess.title}</span>
                      </span>
                      <button
                        type="button"
                        onClick={e => handleDeleteSession(e, sess.id)}
                        aria-label="Hapus riwayat"
                        className="opacity-70 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/30 text-emerald-100 hover:text-white shrink-0"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="flex-1 flex flex-col min-w-0 h-full">
            {/* Compact Top Bar */}
            <header className="sticky top-0 z-10 px-4 sm:px-6 py-2.5 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(v => !v)}
                  aria-label="Toggle Riwayat Chat"
                  className="p-2 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] shrink-0"
                >
                  <Menu className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <SawaMascot3D state={mascotState} size={36} />
                <div className="min-w-0">
                  <h2 className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                    {roleProfile.title}
                  </h2>
                  <p className="text-[11px] text-[#475569] truncate">
                    {roleProfile.role === 'public'
                      ? 'Situs Resmi Yayasan Al Umm Tabalong'
                      : activeUser.userName
                        ? `${activeUser.userName} • ${activeUser.userRoleLabel || activeUser.userRole}`
                        : hint.badge}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {roleProfile.role === 'wali' && students.length > 1 && (
                  <select
                    value={selectedStudentId}
                    onChange={e => setSelectedStudentId(e.target.value)}
                    aria-label="Pilih Ananda"
                    className="hidden sm:block max-w-[185px] px-2.5 py-1.5 text-xs border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:border-[#0F5132]"
                  >
                    {students.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.namaPanggilan || s.namaLengkap} ({s.kelasNama})
                      </option>
                    ))}
                  </select>
                )}

                {roleProfile.role === 'wali' && students.length === 1 && (
                  <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-[#0F5132] truncate max-w-[200px]">
                    Ananda: {students[0].namaPanggilan || students[0].namaLengkap} ({students[0].kelasNama})
                  </span>
                )}

                {(roleProfile.role === 'siakad' || roleProfile.role === 'pendataan') &&
                  activeUser.userName && (
                    <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-[#0F5132] truncate max-w-[240px]">
                      {activeUser.userName} • {activeUser.userRoleLabel || activeUser.userRole}
                    </span>
                  )}

                <button
                  type="button"
                  onClick={voiceCallOpen ? stopVoiceCall : startVoiceCall}
                  aria-label="Telepon AI SAWA Bot"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                    voiceCallOpen
                      ? 'bg-[#D97706] border-[#D97706] text-white'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F5132] hover:bg-emerald-50'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span className="hidden sm:inline">
                    {voiceCallOpen ? 'Sedang Menelepon' : 'Telepon'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopVoiceCall();
                    setModalOpen(false);
                  }}
                  aria-label="Tutup SAWA Bot"
                  className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </header>

            {/* Voice Call Mode View */}
            {voiceCallOpen ? (
              <div className="flex-1 flex flex-col items-center justify-between p-6 bg-[#F8FAFC] overflow-y-auto">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F5132] tabular-nums">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  <span>Panggilan AI Aktif</span>
                  <span className="text-[#475569]">•</span>
                  <span className="font-mono">
                    {String(Math.floor(callSeconds / 60)).padStart(2, '0')}:
                    {String(callSeconds % 60).padStart(2, '0')}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-5 my-2">
                  <div
                    style={{
                      background:
                        'radial-gradient(circle, rgba(16,185,129,0.18) 0%, rgba(15,81,50,0.05) 55%, transparent 75%)'
                    }}
                    className="relative flex items-center justify-center p-8 rounded-full"
                  >
                    {(mascotState === 'listening' || mascotState === 'speaking') && (
                      <span
                        className="absolute inset-3 rounded-full border-2 border-[#10B981]/35 animate-ping"
                        aria-hidden="true"
                      />
                    )}
                    <div className="rounded-full p-5 bg-white/55 backdrop-blur-md max-sm:backdrop-blur-none border border-white/80 shadow-[0_14px_34px_rgba(6,95,70,0.14)]">
                      <div className="rounded-full p-4 bg-white/80 border border-emerald-100 shadow-inner">
                        <SawaMascot3D state={mascotState} size={140} />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-end gap-1 h-5" aria-hidden="true">
                      {[10, 18, 14, 20, 12].map((h, i) => (
                        <span
                          key={i}
                          style={{
                            height:
                              mascotState === 'speaking' || mascotState === 'listening'
                                ? `${h}px`
                                : '4px'
                          }}
                          className={`w-1 rounded-full transition-all duration-200 ${
                            mascotState === 'speaking'
                              ? 'bg-[#0F5132] animate-pulse'
                              : mascotState === 'listening'
                                ? 'bg-[#D97706] animate-pulse'
                                : 'bg-[#CBD5E1]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0F5132]">
                      {micMuted
                        ? 'Mikrofon Dibisukan'
                        : mascotState === 'listening'
                          ? 'Mendengarkan...'
                          : mascotState === 'speaking'
                            ? 'SAWA Bot Berbicara...'
                            : mascotState === 'thinking'
                              ? 'Memproses Perintah Suara...'
                              : 'Siap Mendengarkan'}
                    </p>
                  </div>
                </div>

                <div className="max-w-xl w-full space-y-3">
                  <div className="bg-white/95 border border-[#E2E8F0] shadow-[0_8px_24px_rgba(15,23,42,0.06)] rounded-xl p-4 text-xs text-left space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                      Live Transkrip
                    </p>
                    {voiceTranscript ? (
                      <p className="text-[#475569] whitespace-pre-wrap break-words">
                        <strong className="text-[#0F172A]">Anda:</strong> {voiceTranscript}
                      </p>
                    ) : (
                      <p className="text-[#475569] italic">
                        Ucapkan pertanyaan atau perintah input data, misalnya: &ldquo;Catat refleksi orang tua untuk ananda...&rdquo;
                      </p>
                    )}
                    {voiceReply && (
                      <div className="text-[#0F172A] leading-relaxed pt-2 border-t border-[#E2E8F0] whitespace-pre-wrap break-words">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {voiceReply}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>

                  {voiceUpsertAction && (
                    <div className="bg-white border border-[#0F5132] rounded-lg p-4 text-left space-y-2">
                      <p className="text-xs font-bold text-[#0F5132]">
                        Konfirmasi Input Data ({voiceUpsertAction.targetModule.toUpperCase()})
                      </p>
                      <p className="text-xs text-[#475569]">
                        Santri: <strong>{voiceUpsertAction.santriName || activeStudent?.namaLengkap}</strong>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => applyUpsertAction(voiceUpsertAction)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F5132] text-white text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>
                            {voiceSavedTarget ? 'Tersimpan' : 'Terapkan & Simpan'}
                          </span>
                        </button>
                        {voiceSavedTarget && (
                          <button
                            type="button"
                            onClick={() => handleInspectSavedData(voiceSavedTarget)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#0F5132] bg-white text-[#0F5132] text-xs font-semibold"
                          >
                            <span>Lihat &amp; Cek Data</span>
                            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={toggleMicMute}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold ${
                        micMuted
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-white border-[#E2E8F0] text-[#0F172A]'
                      }`}
                    >
                      {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      <span>{micMuted ? 'Aktifkan Mic' : 'Mute Mic'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopVoiceCall}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold"
                    >
                      <PhoneOff className="w-4 h-4" />
                      <span>Akhiri Telepon</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Scrollable Centered Chat Thread */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-6 pb-6">
                  <div className="max-w-3xl mx-auto w-full space-y-4">
                    {messages.length === 0 ? (
                      <div className="min-h-[55vh] flex flex-col items-center justify-center text-center space-y-5 py-8">
                        <SawaMascot3D state="wave" size={88} />
                        <div className="space-y-1.5 max-w-lg">
                          <h3 className="text-base font-bold text-[#0F172A]">
                            {roleProfile.title}
                          </h3>
                          <p
                            dir="rtl"
                            className="font-arabic text-xl font-bold text-[#0F5132] mb-1"
                          >
                            أهلاً وسهلاً
                          </p>
                          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                            {roleProfile.role === 'public'
                              ? "Assalamu'alaikum! Selamat datang di SAWA Islamic School. Saya SAWA Bot, siap membantu informasi program KB/TK/SD, pendaftaran PSB, dan jadwal sekolah."
                              : roleProfile.role === 'siakad'
                                ? `Assalamu'alaikum ${activeUser.userName || 'Ustadz/Ustadzah'}! Saya SAWA Bot, siap membantu scan tabel nilai, merapikan narasi KUMER/P5, membuat laporan pekanan/bulanan, dan menyiapkan E-Rapor A4.`
                                : roleProfile.role === 'pendataan'
                                  ? `Assalamu'alaikum ${activeUser.userName || 'Admin Pendataan'}! Saya SAWA Bot, siap membantu verifikasi berkas PSB, scan foto/PDF KK, serta melengkapi data Buku Induk santri.`
                                  : `Assalamu'alaikum Ayah & Bunda (${activeUser.userName || 'Wali Santri'})! Saya SAWA Bot, siap mendampingi memantau hafalan & kehadiran ananda ${activeStudent?.namaLengkap || 'tercinta'}, memberi panduan muroja'ah di rumah, serta menyusun Refleksi Orang Tua.`}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl">
                          {roleProfile.quickPrompts.slice(0, 3).map(chip => (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => sendToAssistant(chip)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E2E8F0] bg-white hover:border-[#0F5132] hover:bg-emerald-50/50 text-xs font-medium text-[#0F5132] transition-colors"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.5} />
                              <span>{chip}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      messages.map((m, idx) => {
                        const isLastStreamingBot =
                          streaming &&
                          m.role === 'bot' &&
                          idx === messages.length - 1;
                        const avatarState: MascotState = m.isError
                          ? 'error'
                          : isLastStreamingBot
                            ? m.text
                              ? 'speaking'
                              : 'thinking'
                            : m.mood || detectMascotMoodFromText(m.text);

                        if (m.role === 'user') {
                          return (
                            <div key={m.id} className="flex flex-col items-end">
                              <div className="max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words bg-[#0F5132] text-white">
                                {m.attachmentName && (
                                  <p className="text-[10px] font-semibold opacity-80 mb-1">
                                    Lampiran: {m.attachmentName}
                                  </p>
                                )}
                                {m.text}
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div key={m.id} className="flex items-start gap-3">
                            <div className="w-11 h-11 shrink-0 flex items-center justify-center mt-0.5">
                              <SawaMascot3D
                                state={avatarState}
                                expression={avatarState}
                                size={44}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div
                                className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words border-0 shadow-none ${
                                  m.isError
                                    ? 'bg-rose-50 text-rose-800 rounded-xl px-3.5 py-2.5'
                                    : 'bg-transparent text-[#0F172A] px-0.5 py-1'
                                }`}
                              >
                                {m.text ? (
                                  !m.isError ? (
                                    <ReactMarkdown
                                      remarkPlugins={[remarkGfm]}
                                      components={{
                                        p: ({ children }) => (
                                          <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
                                        ),
                                        ul: ({ children }) => (
                                          <ul className="list-disc my-1.5 pl-5 space-y-1">
                                            {children}
                                          </ul>
                                        ),
                                        ol: ({ children }) => (
                                          <ol className="list-decimal my-1.5 pl-5 space-y-1">
                                            {children}
                                          </ol>
                                        ),
                                        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                                        strong: ({ children }) => (
                                          <strong className="font-bold text-[#0F172A]">{children}</strong>
                                        ),
                                        code: ({ children }) => (
                                          <code className="px-1 py-0.5 rounded bg-white border border-[#E2E8F0] font-mono text-[11px]">
                                            {children}
                                          </code>
                                        )
                                      }}
                                    >
                                      {m.text.replace(/\[MOOD:\s*[a-zA-Z_]+\s*\]\s*/gi, '')}
                                    </ReactMarkdown>
                                  ) : (
                                    m.text
                                  )
                                ) : (
                                  <span className="text-[#475569]">
                                    {streaming ? 'Mengetik...' : ''}
                                  </span>
                                )}
                              </div>

                              {/* Kartu Konfirmasi Input Data (upsert_data) */}
                              {m.upsertAction && !m.isError && (
                                <div className="mt-2 max-w-md w-full bg-white border border-[#0F5132] rounded-xl p-3.5 space-y-2 text-xs">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold text-[#0F5132]">
                                      Siap Simpan ke {m.upsertAction.targetModule.toUpperCase()}
                                    </span>
                                    <span className="text-[11px] text-[#475569]">
                                      {m.upsertAction.santriName || activeStudent?.namaLengkap}
                                    </span>
                                  </div>
                                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2.5 text-[11px] space-y-1">
                                    {Object.entries(m.upsertAction.fields).map(([k, v]) => (
                                      <div key={k} className="flex justify-between gap-2">
                                        <span className="font-semibold text-[#475569]">{k}:</span>
                                        <span className="text-[#0F172A] break-words text-right">{String(v)}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => applyUpsertAction(m.upsertAction!, m.id)}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F5132] hover:bg-[#064E3B] text-white text-xs font-semibold"
                                    >
                                      <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      <span>
                                        {appliedMsgId === m.id
                                          ? 'Tersimpan'
                                          : 'Terapkan & Simpan'}
                                      </span>
                                    </button>

                                    {savedTargets[m.id] && (
                                      <button
                                        type="button"
                                        onClick={() => handleInspectSavedData(savedTargets[m.id])}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#0F5132] bg-white hover:bg-emerald-50 text-[#0F5132] text-xs font-semibold"
                                      >
                                        <span>
                                          {savedTargets[m.id].targetModule === 'wali'
                                            ? 'Lihat Refleksi'
                                            : savedTargets[m.id].targetModule === 'pendataan'
                                              ? 'Cek di Buku Induk'
                                              : 'Cek di SIAKAD'}
                                        </span>
                                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}

                              {m.isError && lastFailedRequest && (
                                <button
                                  type="button"
                                  disabled={streaming}
                                  onClick={() =>
                                    sendToAssistant(
                                      lastFailedRequest.text,
                                      lastFailedRequest.attachment,
                                      true
                                    )
                                  }
                                  className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-rose-200 bg-white hover:bg-rose-50 text-[11px] font-semibold text-rose-700 disabled:opacity-50"
                                >
                                  <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                                  <span>Coba Lagi</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={threadEndRef} className="h-2" />
                  </div>
                </div>

                {/* Sticky Bottom Pill Input Bar (Auto-Wrap Textarea + Shift+Enter) */}
                <div className="sticky bottom-0 px-4 sm:px-6 pb-4 pt-2 bg-[#F8FAFC] shrink-0">
                  <div className="max-w-3xl mx-auto">
                    {attachment && (
                      <div className="mb-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-between text-xs">
                        <span className="text-[#0F5132] font-medium truncate">
                          Lampiran siap kirim: {attachment.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachment(null)}
                          className="text-rose-700 text-[11px] font-semibold hover:underline ml-2 shrink-0"
                        >
                          Hapus
                        </button>
                      </div>
                    )}

                    <div ref={emojiPickerRef} className="relative">
                      {emojiOpen && (
                        <div className="absolute bottom-full left-0 mb-2 z-50 shadow-xl rounded-2xl overflow-hidden border border-[#E2E8F0] bg-white">
                          <EmojiPicker
                            onEmojiClick={handleInsertEmoji}
                            width={320}
                            height={380}
                            searchPlaceholder="Cari emoji..."
                            previewConfig={{ showPreview: false }}
                          />
                        </div>
                      )}
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          setEmojiOpen(false);
                          sendToAssistant(modalInput);
                        }}
                        className="bg-white border border-[#E2E8F0] focus-within:border-[#0F5132] rounded-3xl shadow-sm px-3 py-2 flex items-end gap-1.5 sm:gap-2"
                      >
                        {roleProfile.role !== 'public' && (
                          <label
                            title="Lampirkan Foto / PDF / CSV"
                            className="p-2 rounded-full hover:bg-[#F8FAFC] text-[#475569] hover:text-[#0F5132] cursor-pointer shrink-0"
                          >
                            <Paperclip className="w-4 h-4" strokeWidth={1.5} />
                            <input
                              type="file"
                              accept="image/*,application/pdf,.csv,text/csv"
                              onChange={handleFileAttach}
                              className="hidden"
                            />
                          </label>
                        )}

                        <button
                          type="button"
                          onClick={() => setEmojiOpen(prev => !prev)}
                          title="Pilih Emoji"
                          aria-label="Buka pemilih emoji"
                          className={`p-2 rounded-full hover:bg-[#F8FAFC] shrink-0 transition-colors ${
                            emojiOpen
                              ? 'text-[#0F5132] bg-emerald-50'
                              : 'text-[#475569] hover:text-[#0F5132]'
                          }`}
                        >
                          <Smile className="w-4 h-4" strokeWidth={1.5} />
                        </button>

                      <textarea
                        ref={textareaRef}
                        rows={1}
                        value={modalInput}
                        onChange={e => setModalInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendToAssistant(modalInput);
                          }
                        }}
                        placeholder={roleProfile.placeholder}
                        className="flex-1 bg-transparent px-1 py-1.5 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#475569] resize-none overflow-y-auto max-h-40 focus:outline-none leading-relaxed"
                      />

                      <button
                        type="button"
                        onClick={startVoiceCall}
                        title="Telepon / Suara AI"
                        aria-label="Mulai Telepon AI"
                        className="p-2 rounded-full hover:bg-[#F8FAFC] text-[#475569] hover:text-[#0F5132] shrink-0"
                      >
                        <Mic className="w-4 h-4" strokeWidth={1.5} />
                      </button>

                      <button
                        type="submit"
                        disabled={streaming || !modalInput.trim()}
                        aria-label="Kirim pesan"
                        className="p-2.5 rounded-full bg-[#0F5132] hover:bg-[#064E3B] text-white shrink-0 disabled:opacity-40 transition-colors"
                      >
                        <Send className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      </form>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
