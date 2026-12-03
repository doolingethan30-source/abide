import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import asv from '@/content/scripture/asv.json';
import bbe from '@/content/scripture/bbe.json';
import bsb from '@/content/scripture/bsb.json';
import web from '@/content/scripture/web.json';
import { getPassage } from '@/domain/scripture/references';
import { keys } from '@/lib/queryClient';
import { requireUserId, supabase } from '@/lib/supabase';
import type { Translation } from './profile';

export interface PassageText {
  id: string;
  reference: string;
  text: string;
  translation: Translation;
  copyright: string | null;
  /** true when a licensed translation couldn't load and we showed the default instead */
  fallback: boolean;
}

type Bundle = { passages: Record<string, { ref: string; text: string }> };

/** Public-domain translations shipped inside the app: free, and they work offline. */
export const BUNDLED: Record<'BSB' | 'WEB' | 'ASV' | 'BBE', Bundle> = {
  BSB: bsb as Bundle,
  WEB: web as Bundle,
  ASV: asv as Bundle,
  BBE: bbe as Bundle,
};
export type BundledTranslation = keyof typeof BUNDLED;
export const BUNDLED_ORDER: BundledTranslation[] = ['BSB', 'WEB', 'ASV', 'BBE'];
/** The translation everyone starts with. */
export const DEFAULT_TRANSLATION: BundledTranslation = 'BSB';

export function isBundled(t: Translation | null | undefined): t is BundledTranslation {
  return !!t && t in BUNDLED;
}

export const TRANSLATION_NAMES: Record<Translation, string> = {
  BSB: 'Berean Standard Bible',
  WEB: 'World English Bible',
  ASV: 'American Standard Version',
  BBE: 'Bible in Basic English',
  NIV: 'New International Version',
  NLT: 'New Living Translation',
  ESV: 'English Standard Version',
  MSG: 'The Message',
  TPT: 'The Passion Translation',
};

/** A short description for the settings screen. */
export const TRANSLATION_NOTES: Partial<Record<Translation, string>> = {
  BSB: 'Modern, clear English',
  WEB: 'Modern English; uses God’s name “Yahweh”',
  ASV: 'Classic 1901 wording; uses God’s name “Jehovah”',
  BBE: 'Simple, everyday words',
};

export function bundledPassage(id: string, translation: BundledTranslation = DEFAULT_TRANSLATION): PassageText | null {
  const p = BUNDLED[translation].passages[id];
  if (!p) return null;
  return { id, reference: p.ref, text: p.text, translation, copyright: null, fallback: false };
}

export interface ScriptureConfig {
  /** every translation that can be shown: the bundled ones plus any the server is licensed to serve */
  translations: Translation[];
  /** a licensed translation that free users may also choose, if one is set on the server */
  free: Translation | null;
}

const KNOWN = Object.keys(TRANSLATION_NAMES) as Translation[];

export function parseScriptureConfig(data: unknown): ScriptureConfig {
  const d = (data ?? {}) as { translations?: unknown; free?: unknown };
  const licensed = Array.isArray(d.translations)
    ? d.translations.filter((t): t is Translation => KNOWN.includes(t as Translation) && !isBundled(t as Translation))
    : [];
  const translations: Translation[] = [...BUNDLED_ORDER, ...licensed];
  const free = licensed.includes(d.free as Translation) ? (d.free as Translation) : null;
  return { translations, free };
}

export function useScriptureConfig() {
  return useQuery({
    queryKey: keys.translations,
    staleTime: 6 * 60 * 60_000,
    queryFn: async (): Promise<ScriptureConfig> => {
      const { data, error } = await supabase().functions.invoke('scripture?list=1', { method: 'GET' });
      return parseScriptureConfig(error ? null : data);
    },
  });
}

/**
 * Copyrighted translations (ESV, NIV, NLT…) stay hidden until their
 * licences are signed. Until then nobody sees or picks them, Premium or not, and
 * they are not part of Premium. Turn this on, and decide free or Premium,
 * once the first licence is in place (see docs/CONTENT_LICENSING.md).
 */
export const LICENSED_TRANSLATIONS_LIVE = false;

/**
 * Whether she may use a translation. Choosing a translation is Premium: free
 * users read the Berean Standard Bible. Licensed ones only once live.
 */
export function canChooseTranslation(t: Translation, premium: boolean, cfg: ScriptureConfig | undefined, live = LICENSED_TRANSLATIONS_LIVE): boolean {
  if (isBundled(t)) return premium || t === DEFAULT_TRANSLATION;
  if (!live) return false;
  if (!cfg?.translations.includes(t)) return false;
  return premium || cfg.free === t;
}

/** The translation to show: her choice if she may use it, otherwise the default (BSB). */
export function translationFor(premium: boolean, chosen: Translation | null | undefined, cfg: ScriptureConfig | undefined): Translation {
  if (chosen && canChooseTranslation(chosen, premium, cfg)) return chosen;
  return DEFAULT_TRANSLATION;
}

/**
 * Passage text in her translation. Bundled translations are read from the app
 * (offline). Licensed ones come from the server and fall back to the default
 * translation, clearly labelled, if they can't be loaded.
 */
export function usePassage(id: string, translation: Translation = DEFAULT_TRANSLATION) {
  return useQuery({
    queryKey: keys.passage(id, translation),
    staleTime: Infinity,
    queryFn: async (): Promise<PassageText | null> => {
      if (isBundled(translation)) return bundledPassage(id, translation);
      const local = bundledPassage(id);
      const ref = getPassage(id);
      if (!ref) return local;
      const { data, error } = await supabase().functions.invoke('scripture', {
        body: { translation, usfm: ref.usfm, chapter: ref.chapter, from: ref.from, to: ref.to },
      });
      if (error || !data?.text) return local ? { ...local, fallback: true } : null;
      return { id, reference: ref.display, text: data.text, translation, copyright: data.copyright ?? null, fallback: false };
    },
    placeholderData: () => bundledPassage(id, isBundled(translation) ? translation : DEFAULT_TRANSLATION),
  });
}

export function useSavedVerses(enabled = true) {
  return useQuery({
    queryKey: keys.savedVerses,
    enabled,
    queryFn: async () => {
      const userId = await requireUserId();
      const { data, error } = await supabase()
        .from('saved_verses')
        .select('passage_id, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map((r) => r.passage_id as string);
    },
  });
}

export function useToggleSavedVerse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, saved }: { id: string; saved: boolean }) => {
      const userId = await requireUserId();
      const q = saved
        ? supabase().from('saved_verses').delete().eq('user_id', userId).eq('passage_id', id)
        : supabase().from('saved_verses').upsert({ user_id: userId, passage_id: id });
      const { error } = await q;
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.savedVerses }),
  });
}
