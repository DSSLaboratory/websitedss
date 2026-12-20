// Jalankan di konsol halaman. Hasil [] = lolos.
// Batas: teks di atas foto tidak bisa dihitung kontrasnya di sini; lihat dengan mata.
(async () => {
  const temuan = [];
  const gambar = [...document.querySelectorAll('img')];
  gambar.forEach((i) => (i.loading = 'eager'));
  await Promise.all(gambar.map((i) => i.decode().catch(() => {})));
  gambar.filter((i) => !i.naturalWidth).forEach((i) => temuan.push(`gambar rusak: ${i.src}`));

  const luber = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (luber > 0) temuan.push(`halaman bisa digeser ke samping ${luber}px`);

  const id = [...document.querySelectorAll('[id]')].map((e) => e.id);
  [...new Set(id.filter((x, n) => id.indexOf(x) !== n))].forEach((x) => temuan.push(`id ganda: ${x}`));
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.hash.length > 1 && !document.getElementById(decodeURIComponent(a.hash.slice(1))) && temuan.push(`tautan putus: ${a.hash}`));

  const angka = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const terang = (c) => c.slice(0, 3).map((v) => ((v /= 255), v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, n) => t + v * [0.2126, 0.7152, 0.0722][n], 0);
  document.querySelectorAll('main *, header *, footer *').forEach((e) => {
    if (e.closest('svg, [aria-hidden="true"], astro-dev-toolbar') || !e.offsetParent || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
    let latar = [255, 255, 255];
    const lapis = [];
    for (let q = e; q; q = q.parentElement) {
      const x = angka(getComputedStyle(q).backgroundColor);
      const a = x[3] ?? 1;
      if (a === 1) {
        latar = x;
        break;
      }
      if (a > 0) lapis.push(x);
    }
    lapis.reverse().forEach((x) => (latar = latar.slice(0, 3).map((v, n) => x[n] * x[3] + v * (1 - x[3]))));
    const gaya = getComputedStyle(e);
    const [a, b] = [terang(angka(gaya.color)), terang(latar)].sort((m, n) => n - m);
    const kontras = (a + 0.05) / (b + 0.05);
    const px = parseFloat(gaya.fontSize);
    const besar = px >= 24 || (px >= 18.66 && +gaya.fontWeight >= 700);
    if (kontras < (besar ? 3 : 4.5)) temuan.push(`kontras ${kontras.toFixed(2)}: "${e.textContent.trim().slice(0, 30)}"`);
  });

  document.querySelectorAll('button, .cta, nav a').forEach((e) => {
    const k = e.getBoundingClientRect();
    if (innerWidth < 700 && k.width && k.height < 43.5) temuan.push(`target sentuh ${Math.round(k.height)}px: "${e.textContent.trim().slice(0, 30)}"`);
  });
  return [...new Set(temuan)];
})();
