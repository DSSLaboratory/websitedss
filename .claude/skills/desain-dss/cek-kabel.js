// Jalankan di konsol halaman simulasi saat `npm run dev`. Hasil [] = tidak ada kabel yang menembus komponen atau kabel lain.
// Ujung kabel dilewati, karena di situ kabel memang bertemu pin atau lubang.
(async () => {
  const { buatModel } = await import('/src/simulasi/model.ts');
  const { rangkaian } = await import('/src/simulasi/rangkaian.ts');
  const temuan = [];
  for (const r of rangkaian) {
    const { grup } = buatModel(r);
    grup.updateMatrixWorld(true);
    const kabel = [];
    const benda = [];
    grup.traverse((o) => {
      if (!o.isMesh) return;
      if (o.userData.kabel) return kabel.push({ nama: `${o.userData.kabel.dari} ke ${o.userData.kabel.ke}`, p: o.geometry.parameters.path.getSpacedPoints(220) });
      const tipe = o.geometry.type;
      if (tipe === 'TubeGeometry' || (o.parent === grup && tipe === 'CylinderGeometry')) return; // kaki komponen dan ujung jumper
      let b = o.parent;
      while (b && !b.userData.bagian) b = b.parent;
      o.geometry.computeBoundingBox();
      benda.push({ nama: b?.userData.bagian ?? 'papan', balik: o.matrixWorld.clone().invert(), kotak: o.geometry.boundingBox.clone().expandByScalar(0.12) });
    });
    const ujung = (k, i) => Math.min(k.p[i].distanceTo(k.p[0]), k.p[i].distanceTo(k.p.at(-1)));
    for (const k of kabel) for (const b of benda) if (k.p.some((q, i) => ujung(k, i) > 0.9 && b.kotak.containsPoint(q.clone().applyMatrix4(b.balik)))) temuan.push(`${r.id}: kabel ${k.nama} menembus ${b.nama}`);
    kabel.forEach((a, n) =>
      kabel.slice(n + 1).forEach((b) => {
        const dekat = a.p.some((q, i) => ujung(a, i) > 1.2 && b.p.some((w, j) => ujung(b, j) > 1.2 && q.distanceTo(w) < 0.56));
        if (dekat) temuan.push(`${r.id}: kabel ${a.nama} menyentuh ${b.nama}`);
      }),
    );
  }
  return temuan;
})();
