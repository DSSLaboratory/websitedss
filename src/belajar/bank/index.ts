import type { Bab } from '../soal';
import iot from './iot';
import logpem from './logpem';
import pti from './pti';
import simkom from './simkom';
import vba from './vba';

/** Kunci = nama file di src/content/modul/ tanpa .mdx. */
export const bank: Record<string, Bab | undefined> = { ...logpem, ...iot, ...simkom, ...vba, ...pti };

/** Judul sub bab yang cocok dengan awalan `sub`. */
export const cariSub = <T extends { text: string }>(judul: T[], sub: string) => judul.find((h) => h.text === sub || h.text.startsWith(`${sub} `));
