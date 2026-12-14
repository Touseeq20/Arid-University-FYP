import {
  CATEGORIES,
  PRIORITY_ORDER,
  normalizeCategory,
} from '../utils/dummyData';

/**
 * AI helper with two independent providers.
 *
 * 1. OpenRouter (free models)  -> EXPO_PUBLIC_OPENROUTER_API_KEY
 * 2. Google Gemini             -> EXPO_PUBLIC_GEMINI_API_KEY
 *
 * Each request is tried on the first provider, then the other, so a single
 * provider outage never breaks the app. If every provider fails, every public
 * function falls back to the local rule-based analyzer.
 */
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_KEY = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || '';

const GEMINI_BASE_URL =
  'https://generativelanguage.googleapis.com/v1beta/models';
const GEMINI_KEYS = [
  process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
  process.env.EXPO_PUBLIC_GEMINI_API_KEY_2 || '',
].filter(Boolean);

export const AI_ENABLED = Boolean(OPENROUTER_KEY || GEMINI_KEYS.length > 0);

// Fast-first attempts across configured providers/keys.
// Gemini keys are tried first (fast), OpenRouter is fallback.
const PROVIDER_ATTEMPTS = [
  ...GEMINI_KEYS.map((key, index) => ({
    provider: 'gemini',
    model: 'gemini-2.0-flash',
    keyIndex: index,
  })),
  ...(OPENROUTER_KEY
    ? [{ provider: 'openrouter', model: 'meta-llama/llama-3.2-3b-instruct:free', keyIndex: 0 }]
    : []),
];

const PER_ATTEMPT_TIMEOUT_MS = 7000;
const TOTAL_AI_BUDGET_MS = 10000;

const CATEGORY_PROMPT = CATEGORIES.join(' | ');

// Remember the attempt that worked last so later requests start with it.
let activeAttemptKey = null;

const orderedAttempts = () => {
  const configured = PROVIDER_ATTEMPTS;
  if (!activeAttemptKey) return configured;
  return [
    ...configured.filter((a) => `${a.provider}:${a.keyIndex}` === activeAttemptKey),
    ...configured.filter((a) => `${a.provider}:${a.keyIndex}` !== activeAttemptKey),
  ];
};

const fetchWithTimeout = async (url, options, timeoutMs) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const callOpenRouter = async (model, messages, maxTokens, timeoutMs) => {
  const response = await fetchWithTimeout(
    OPENROUTER_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENROUTER_KEY}`,
        'HTTP-Referer': 'https://github.com/Touseeq20/Arid-University-FYP',
        'X-Title': 'CampusCare FYP',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.1,
        max_tokens: maxTokens,
      }),
    },
    timeoutMs
  );

  if (!response.ok) {
    throw new Error(`OpenRouter error ${response.status}`);
  }

  const data = await response.json();
  return String(data?.choices?.[0]?.message?.content || '').trim();
};

const callGemini = async (model, apiKey, messages, maxTokens, timeoutMs) => {
  const systemText = messages
    .filter((m) => m.role === 'system')
    .map((m) => m.content)
    .filter(Boolean)
    .join('\n\n');

  const userText = messages
    .filter((m) => m.role !== 'system')
    .map((m) => m.content)
    .filter(Boolean)
    .join('\n\n');

  const body = {
    contents: [{ role: 'user', parts: [{ text: userText }] }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: maxTokens,
    },
  };

  if (systemText) {
    body.systemInstruction = { parts: [{ text: systemText }] };
  }

  const response = await fetchWithTimeout(
    `${GEMINI_BASE_URL}/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
    },
    timeoutMs
  );

  if (!response.ok) {
    throw new Error(`Gemini error ${response.status}`);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .map((part) => part?.text || '')
    .join('\n')
    .trim();
};

/**
 * Send a chat request through configured providers (primary then fallback).
 * Returns the raw model text or '' when unavailable. Never throws.
 * Logs timing/provider/errors without exposing secrets.
 */
const requestWithAI = async (messages, { maxTokens = 700, purpose = 'ai' } = {}) => {
  if (!AI_ENABLED) {
    console.log(`[AI] ${purpose}: skipped (no API key configured)`);
    return '';
  }

  const deadline = Date.now() + TOTAL_AI_BUDGET_MS;
  const attempts = orderedAttempts();
  let lastError = '';

  for (const attempt of attempts) {
    const remaining = deadline - Date.now();
    if (remaining <= 1200) break;
    const timeoutMs = Math.min(PER_ATTEMPT_TIMEOUT_MS, remaining);
    const started = Date.now();
    const keyIndex = attempt.keyIndex || 0;
    try {
      const content =
        attempt.provider === 'gemini'
          ? await callGemini(attempt.model, GEMINI_KEYS[keyIndex], messages, maxTokens, timeoutMs)
          : await callOpenRouter(attempt.model, messages, maxTokens, timeoutMs);

      const ms = Date.now() - started;
      if (content) {
        activeAttemptKey = `${attempt.provider}:${keyIndex}`;
        console.log(`[AI] ${purpose}: ok provider=${attempt.provider} model=${attempt.model} key=${keyIndex + 1} ms=${ms}`);
        return content;
      }
      lastError = 'empty response';
      console.log(`[AI] ${purpose}: empty provider=${attempt.provider} model=${attempt.model} key=${keyIndex + 1} ms=${ms}`);
    } catch (e) {
      const ms = Date.now() - started;
      const msg = String(e?.message || e || 'error').slice(0, 120);
      lastError = msg;
      console.log(`[AI] ${purpose}: fail provider=${attempt.provider} model=${attempt.model} key=${keyIndex + 1} ms=${ms} err=${msg}`);
    }
  }

  console.log(`[AI] ${purpose}: fallback used (${lastError || 'no provider response'})`);
  return '';
};

const extractJson = (text) => {
  if (!text) return null;
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch (e) {
    return null;
  }
};

const normalizePriority = (raw) => {
  if (!raw) return null;
  const lower = String(raw).toLowerCase();
  return PRIORITY_ORDER.find((p) => p.toLowerCase() === lower) || null;
};

/* ------------------------- Local fallback ------------------------- */

export const fallbackClassify = (title, description) => {
  const text = `${title} ${description}`.toLowerCase();
  let category = 'Other';

  if (
    /(harass|abuse|threat|ragging|bully|violence|fight|assault|misbehav|discriminat)/.test(
      text
    )
  ) {
    category = 'Harassment & Disciplinary Issues';
  } else if (/(bus|van|transport|shuttle|driver|route|pick.?and.?drop)/.test(text)) {
    category = 'Transport';
  } else if (
    /(ac\b|air condition|electric|electricity|water|plumb|clean|repair|maintenance|classroom|furniture|light|fan\b|lift|elevator|washroom|toilet)/.test(
      text
    )
  ) {
    category = 'Facilities & Maintenance';
  } else if (/(fee|scholarship|payment|refund|fine|dues|challan|late fee|installment)/.test(text)) {
    category = 'Fee & Financial Issues';
  } else if (/(exam|result|marks|grade|transcript|recheck|paper|viva|gpa|cgpa)/.test(text)) {
    category = 'Examination & Results';
  } else if (/(teacher|faculty|lecturer|professor|staff|instructor|behavior|behaviour)/.test(text)) {
    category = 'Faculty & Staff Complaints';
  } else if (/(admin|office|registrar|document|certificate|degree|admission|record)/.test(text)) {
    category = 'Administrative Issues';
  } else if (
    /(wifi|internet|network|computer|software|printer|laptop|portal|login|email|lms|website)/.test(
      text
    )
  ) {
    category = 'IT & Technical Support';
  } else if (/(hostel|room|mess|warden|dorm|water supply|roommate|accommodation)/.test(text)) {
    category = 'Hostel & Accommodation';
  } else if (/(course|lecture|assignment|lab|library|timetable|class|syllabus|academic)/.test(text)) {
    category = 'Academic Issues';
  }

  let priority = 'Medium';

  if (
    /(harass|abuse|threat|ragging|violence|assault|danger|fire|electric shock|health|sick|hospital|flood|emergency|injur)/.test(
      text
    )
  ) {
    priority = 'Critical';
  } else if (
    /(urgent|asap|immediately|deadline|exam|result|fee|refund|not working|broken|down|outage|no water|no electricity|days)/.test(
      text
    )
  ) {
    priority = 'High';
  } else if (text.length < 40) {
    priority = 'Low';
  }

  return {
    category,
    priority,
    summary: '',
    reason: 'Classified locally (AI unavailable)',
    source: 'fallback',
  };
};

/* ------------------------- Public API ----------------------------- */

/**
 * Classify a complaint into category + priority using AI.
 * Returns { category, priority, summary, reason, source }.
 */
export const classifyComplaint = async ({ title, description }) => {
  const fallback = () => fallbackClassify(title || '', description || '');

  if (!AI_ENABLED) return fallback();

  const messages = [
    {
      role: 'system',
      content:
        `You are an assistant for a university complaint management system. Classify the complaint by its context and seriousness. ` +
        `Reply with ONLY compact JSON and nothing else: {"category":"${CATEGORY_PROMPT}","priority":"Low|Medium|High|Critical","summary":"max 30 words","reason":"max 12 words"}`,
    },
    {
      role: 'user',
      content: `Title: ${title || '(no title)'}\nDescription: ${description || '(no description)'}`,
    },
  ];

  const content = await requestWithAI(messages, { maxTokens: 220, purpose: 'classify' });
  const parsed = extractJson(content);
  const category = parsed?.category ? normalizeCategory(parsed.category) : null;
  const priority = normalizePriority(parsed?.priority);

  if (category && priority) {
    return {
      category,
      priority,
      summary: parsed?.summary ? String(parsed.summary).trim() : '',
      reason: parsed?.reason ? String(parsed.reason).slice(0, 120) : '',
      source: 'ai',
    };
  }

  return fallback();
};

const fallbackReply = (complaint) => {
  const name = complaint.studentName ? complaint.studentName.split(' ')[0] : 'Student';
  const templates = {
    'IT & Technical Support': `Dear ${name}, we have received your complaint "${complaint.title}". Our IT team is investigating the issue and will update you shortly.`,
    'Academic Issues': `Dear ${name}, thank you for reporting "${complaint.title}". We have forwarded it to the academic office for review.`,
    'Examination & Results': `Dear ${name}, your concern about "${complaint.title}" has been forwarded to the examination cell for verification.`,
    'Fee & Financial Issues': `Dear ${name}, we acknowledge your concern regarding "${complaint.title}". Please share any payment receipts to speed up verification.`,
    'Hostel & Accommodation': `Dear ${name}, your complaint about "${complaint.title}" has been noted. Hostel administration has been informed.`,
    'Facilities & Maintenance': `Dear ${name}, thank you for reporting "${complaint.title}". Our facilities team has been asked to inspect the issue.`,
    Transport: `Dear ${name}, we have noted your transport complaint "${complaint.title}" and forwarded it to the transport office.`,
    'Faculty & Staff Complaints': `Dear ${name}, your concern regarding "${complaint.title}" has been forwarded to the relevant department for review.`,
    'Harassment & Disciplinary Issues': `Dear ${name}, this is a serious matter. Your complaint "${complaint.title}" has been escalated to Student Affairs for immediate review.`,
    'Administrative Issues': `Dear ${name}, thank you for your complaint "${complaint.title}". We are reviewing the matter and will take appropriate action.`,
    Other: `Dear ${name}, thank you for your complaint. We are looking into it and will update you soon.`,
  };
  return (
    templates[complaint.category] ||
    `Dear ${name}, thank you for your complaint. We are looking into it and will update you soon.`
  );
};

const tidyText = (text) => {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
};

const titleFromText = (text) => {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Student Complaint';
  const firstSentence = cleaned.split(/[.!?]/)[0].trim() || cleaned;
  const words = firstSentence.split(' ').slice(0, 8);
  const title = words.join(' ');
  return words.length < firstSentence.split(' ').length ? `${title}...` : title;
};

const summaryFromText = (text) => {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  const firstSentence = cleaned.split(/(?<=[.!?])\s/)[0] || cleaned;
  return firstSentence.length > 160
    ? `${firstSentence.slice(0, 157).trim()}...`
    : firstSentence;
};

/**
 * Analyse a free-text complaint written by a student.
 * Returns { title, rewritten, category, priority, summary, reason, source }.
 * The student only writes the message — the AI prepares a clear title,
 * a professional rewrite, the category, the priority and a summary.
 */
export const analyzeComplaint = async ({ description }) => {
  const text = String(description || '').trim();

  const localResult = () => {
    const classified = fallbackClassify('', text);
    const summary = summaryFromText(text);
    return {
      title: titleFromText(text),
      rewritten: tidyText(text),
      category: classified.category,
      priority: classified.priority,
      summary: summary || classified.reason,
      reason: classified.reason,
      source: 'fallback',
    };
  };

  if (!AI_ENABLED) return localResult();

  const messages = [
    {
      role: 'system',
      content:
        `You are an assistant for a university complaint management system. A student writes a complaint in plain English. ` +
        `Rewrite it as a clear, factual, professional complaint in English without adding new facts or promises. ` +
        `Create a short title (max 8 words), choose the best category from this list: ${CATEGORY_PROMPT}. ` +
        `Assign priority from real-world context and seriousness, not only keywords: ` +
        `Critical = immediate safety, health, harassment or discipline risk; ` +
        `High = blocks exams, fees, hostel or essential services; ` +
        `Medium = a normal issue needing attention; ` +
        `Low = minor inconvenience. ` +
        `Write a helpful summary (max 30 words) for administrators. ` +
        `Reply with ONLY compact JSON and nothing else: {"title":"...","rewritten":"...","category":"...","priority":"Low|Medium|High|Critical","summary":"...","reason":"max 12 words"}`,
    },
    {
      role: 'user',
      content: `Complaint message: ${text || '(empty)'}`,
    },
  ];

  const content = await requestWithAI(messages, { maxTokens: 450, purpose: 'analyze-complaint' });
  const parsed = extractJson(content);
  const category = parsed?.category ? normalizeCategory(parsed.category) : null;
  const priority = normalizePriority(parsed?.priority);

  if (category && priority) {
    return {
      title: String(parsed?.title || '').trim().slice(0, 90) || titleFromText(text),
      rewritten: String(parsed?.rewritten || '').trim() || tidyText(text),
      category,
      priority,
      summary:
        String(parsed?.summary || '').trim() ||
        summaryFromText(text) ||
        String(parsed?.reason || '').trim(),
      reason: parsed?.reason ? String(parsed.reason).slice(0, 120) : '',
      source: 'ai',
    };
  }

  return localResult();
};

/**
 * Rewrite an admin's draft reply into a polished, professional message.
 * If the draft is empty, generate a fresh reply instead.
 */
export const rewriteReply = async ({ text, complaint }) => {
  const draft = String(text || '').trim();
  if (!draft) return generateReply(complaint);

  const localResult = () => tidyText(draft);

  if (!AI_ENABLED) return localResult();

  const messages = [
    {
      role: 'system',
      content:
        'You are a university administrator replying to a student complaint. Rewrite the draft reply into a short, polite, professional message in clear English. Keep the same meaning and do not invent promises, decisions or actions. Return ONLY the rewritten message text, no subject, no markdown, maximum 80 words.',
    },
    {
      role: 'user',
      content: `Student: ${complaint.studentName}\nCategory: ${complaint.category}\nPriority: ${complaint.priority}\nComplaint: ${complaint.title}\nDetails: ${complaint.description}\n\nAdministrator draft reply:\n${draft}`,
    },
  ];

  const content = await requestWithAI(messages, { maxTokens: 180, purpose: 'rewrite-reply' });
  if (content) {
    return content.replace(/^["']|["']$/g, '').trim();
  }

  return localResult();
};

/**
 * Generate a professional reply for the admin to send to the student.
 */
export const generateReply = async (complaint) => {
  if (!AI_ENABLED) return fallbackReply(complaint);

  const messages = [
    {
      role: 'system',
      content:
        'You write short, polite, professional replies from a university administration to students about their complaints. Reply with the message text only. No subject, no markdown, maximum 70 words. Never invent promises or actions that are not confirmed.',
    },
    {
      role: 'user',
      content: `Student: ${complaint.studentName}\nCategory: ${complaint.category}\nPriority: ${complaint.priority}\nStatus: ${complaint.status}\nComplaint: ${complaint.title}\nDetails: ${complaint.description}`,
    },
  ];

  const content = await requestWithAI(messages, { maxTokens: 180, purpose: 'generate-reply' });
  if (content) {
    return content.replace(/^["']|["']$/g, '').trim();
  }

  return fallbackReply(complaint);
};
