import { z } from 'zod';

const skinSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string(),
  mine: z.string().min(1),
  flag: z.string().min(1),
});

export type Skin = z.infer<typeof skinSchema>;

export const DEFAULT_SKIN: Skin = {
  id: 'default',
  name: 'Classic',
  category: '',
  mine: '💣',
  flag: '🚩',
};

export async function fetchSkins(
  category: string,
  signal: AbortSignal,
): Promise<Skin[]> {
  const url = `${import.meta.env.VITE_API_URL}/api/skins?category=${encodeURIComponent(category)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return z.array(skinSchema).parse(await res.json());
}
