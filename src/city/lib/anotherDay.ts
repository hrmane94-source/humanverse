export interface BonusSceneResult {
  dayLabel: string;
  title: string;
  text: string;
}

/**
 * Optional "Another day" bonus hook. Never reads or embeds GEMINI_API_KEY in client code.
 * Calls a server endpoint if configured; returns null if unavailable so the UI can hide the button gracefully.
 */
export async function requestAnotherDay(params: {
  worldId: string;
  worldTitle: string;
  characterName: string;
  sceneTitle: string;
  sceneText: string;
}): Promise<BonusSceneResult | null> {
  try {
    const res = await fetch('/api/another-day', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<BonusSceneResult>;
    if (typeof data.text !== 'string' || !data.text.trim()) return null;
    return {
      dayLabel: typeof data.dayLabel === 'string' && data.dayLabel ? data.dayLabel : 'Another Day · Bonus',
      title: typeof data.title === 'string' && data.title ? data.title : 'A quiet turning point',
      text: data.text.trim(),
    };
  } catch {
    return null;
  }
}
