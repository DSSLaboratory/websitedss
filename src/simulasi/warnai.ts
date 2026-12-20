/** Pewarna sketch Arduino untuk jendela kode. Dijalankan saat build. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const warnaiIno = (kode: string) =>
  kode.split('\n').map((baris) => {
    const k = baris.indexOf('//');
    const isi = esc(k >= 0 ? baris.slice(0, k) : baris)
      .replace(/("[^"]*")/g, '<span class="s">$1</span>')
      .replace(/(#include|#define|\b(?:void|int|float|const|if|else|while|for|HIGH|LOW|INPUT_PULLUP|INPUT|OUTPUT)\b)(?![^<]*<\/span>)/g, '<span class="k">$1</span>')
      .replace(/\b(\w+)(?=\()(?![^<]*<\/span>)/g, '<span class="f">$1</span>');
    return isi + (k >= 0 ? `<span class="c">${esc(baris.slice(k))}</span>` : '');
  });
