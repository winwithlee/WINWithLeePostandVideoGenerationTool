// Talks to our own backend (server/index.js), which holds the Claude API key
// and calls Anthropic on the app's behalf. Never call the Anthropic API
// directly from the browser — see server/index.js for why.

const parseErrorBody = async (res: Response): Promise<string | undefined> => {
  try {
    const body = await res.json();
    return typeof body?.error === 'string' ? body.error : undefined;
  } catch {
    return undefined;
  }
};

export const generateViralPost = async (topic: string, style: string): Promise<string> => {
  const res = await fetch('/api/post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, style }),
  });

  if (!res.ok) {
    throw new Error(await parseErrorBody(res) ?? 'Failed to generate the social media post.');
  }

  const data = await res.json();
  return data.post as string;
};

export const generateCommentStack = async (
  topic: string,
  postContent: string,
  count: number,
): Promise<string[]> => {
  if (count <= 0) return [];

  const res = await fetch('/api/comments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, post: postContent, count }),
  });

  if (!res.ok) {
    throw new Error(await parseErrorBody(res) ?? 'Failed to generate the comment stack.');
  }

  const data = await res.json();
  return Array.isArray(data.comments) ? (data.comments as string[]) : [];
};
