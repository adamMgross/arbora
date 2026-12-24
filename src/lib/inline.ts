const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const plain = (source: string): string =>
  source
    .replace(/\[([^\]]+)\]\([^)\s"]+\)/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^["“](.*)["”]$/s, '$1');

export function inline(source: string): string {
  return escapeHtml(source)
    .replace(/\[([^\]]+)\]\(([^)\s"]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}
