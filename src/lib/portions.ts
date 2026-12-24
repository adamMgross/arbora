export interface PortionVoice {
  passage: string;
  voice: string;
  tradition: string;
  page?: string;
}

export interface PortionRecord {
  id: string;
  window: number;
  ground: string;
  ink: string;
  focus: number;
  text: PortionVoice;
  answer: PortionVoice;
}

export function portionProblem(
  { id, text, answer }: Pick<PortionRecord, 'id' | 'text' | 'answer'>,
  passages: Map<string, { checked?: string | undefined }>,
): string | null {
  if (text.tradition === answer.tradition) return `Portion "${id}" answers itself from one tradition`;
  for (const { passage } of [text, answer]) {
    const found = passages.get(passage);
    if (!found) return `Unknown passage "${passage}" in portion "${id}"`;
    if (!found.checked) return `Passage "${passage}" in portion "${id}" has no checked source`;
  }
  return null;
}
