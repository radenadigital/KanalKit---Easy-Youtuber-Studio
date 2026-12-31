import type {
  BackgroundRecipe,
  CalendarItem,
  DescriptionData,
  KeywordResearchData,
  NameIdea,
  ScriptData,
  TrendResult,
  VisualDirection,
} from '../types';

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    throw new Error('Server tidak mengembalikan respons yang valid.');
  }

  if (!res.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Permintaan gagal (HTTP ${res.status}).`;
    throw new Error(errMsg);
  }

  return data as T;
}

export const api = {
  generateNames: (payload: {
    niche: string;
    audience: string;
    style: string;
    language: string;
    keywords: string;
  }) => postJson<{ ideas: NameIdea[] }>('/api/generate/names', payload),

  generateDescription: (payload: {
    channelName: string;
    niche: string;
    audience: string;
    tone: string;
    schedule: string;
    valueProp: string;
  }) => postJson<DescriptionData>('/api/generate/description', payload),

  generateKeywords: (payload: {
    niche: string;
    channelName: string;
    topicIdea: string;
    audience: string;
  }) => postJson<KeywordResearchData>('/api/generate/keywords', payload),

  generateTrends: (payload: { query: string }) =>
    postJson<TrendResult>('/api/generate/trends', payload),

  generateScript: (payload: {
    title: string;
    channelName: string;
    keyword: string;
    duration: string;
    format: string;
    tone: string;
    extraNotes: string;
  }) => postJson<ScriptData>('/api/generate/script', payload),

  generateVisualDirection: (payload: {
    channelName: string;
    niche: string;
    videoTitle: string;
    mood: string;
  }) => postJson<VisualDirection>('/api/generate/visual-direction', payload),

  generateBackgroundRecipes: (payload: {
    target: 'banner' | 'thumbnail';
    channelName: string;
    niche: string;
    videoTitle: string;
    mood: string;
    styleHint: string;
  }) => postJson<{ recipes: BackgroundRecipe[] }>('/api/generate/background-recipe', payload),

  generateCalendar: (payload: {
    channelName: string;
    niche: string;
    audience: string;
    tone: string;
    mix: 'balanced' | 'shorts-heavy' | 'long-heavy';
    focus: string;
  }) => postJson<{ items: CalendarItem[] }>('/api/generate/calendar', payload),
};
