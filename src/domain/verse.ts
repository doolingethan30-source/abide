/**
 * A passage can run to several verses; on Today we show only its opening, so
 * the calendar stays on the same screen. The full passage opens on tap.
 */
export function verseOpening(text: string, max = 96): string {
  const t = text.trim().replace(/\s+/g, ' ');
  const sentence = t.match(/^.+?[.!?;](?=\s|$)/)?.[0];
  if (sentence && sentence.length <= max) return sentence.length < t.length ? sentence.replace(/[;,:]$/, '') + (/[.!?]$/.test(sentence) ? '' : '…') : sentence;
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  // Prefer to stop at a natural pause (a comma or clause break) rather than mid-phrase.
  const pause = Math.max(cut.lastIndexOf(', '), cut.lastIndexOf('; '), cut.lastIndexOf(': '));
  if (pause >= 40) return cut.slice(0, pause).replace(/[“”"]+$/, '') + '…';
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), 60)).replace(/[\s,;:.]+$/, '') + '…';
}
