// Periksa rangkaian di src/simulasi/rangkaian.ts: tiap kaki sampai ke pin yang dipakai sketch, tanpa hubung singkat.
// Jalankan: node scripts/cek_rangkaian.ts
import assert from 'node:assert/strict';
import { jaringan, rangkaian, sambungan } from '../src/simulasi/rangkaian.ts';

// Yang seharusnya, menurut sketch dan tabel pin di Modul 1 dan 2. "GND~220" = ke GND lewat resistor 220 ohm.
const led13 = { 'led.kaki panjang (+)': 'D13', 'led.kaki pendek (−)': 'GND~220' };
const harus: Record<string, Record<string, string>> = {
  cahaya: { 'ldr.kaki 1': '5V', 'ldr.kaki 2': 'A0 GND~10000', ...led13 },
  jarak: { 'sonar.VCC': '5V', 'sonar.Trig': 'D8', 'sonar.Echo': 'D9', 'sonar.GND': 'GND', 'lcd.GND': 'GND', 'lcd.VCC': '5V', 'lcd.SDA': 'A4', 'lcd.SCL': 'A5' },
  tombol: { 'tombol.A': 'D2', 'tombol.B': 'D2', 'tombol.C': 'GND', 'tombol.D': 'GND', ...led13 },
  dht: { 'dht.VCC': '5V', 'dht.Data': 'D2', 'dht.NC': '', 'dht.GND': 'GND', ...led13 },
  suhu: { 'suhu.VCC': '5V', 'suhu.Out': 'A0', 'suhu.GND': 'GND' },
  gerak: { 'pir.Sinyal': 'D12', 'pir.VCC': '5V', 'pir.GND': 'GND' },
  led: { 'led.kaki panjang (+)': 'D8', 'led.kaki pendek (−)': 'GND~220' },
  buzzer: { 'buzzer.+': 'D2', 'buzzer.−': 'GND' },
  segmen: { 'segmen.a': 'D6', 'segmen.b': 'D7', 'segmen.c': 'D8', 'segmen.d': 'D9', 'segmen.e': 'D10', 'segmen.f': 'D11', 'segmen.g': 'D12', 'segmen.dp': 'D13', 'segmen.COM': '5V~220', 'segmen.COM2': '' },
  servo: { 'servo.GND (cokelat)': 'GND', 'servo.VCC (merah)': '5V', 'servo.Sinyal (oranye)': 'D9' },
  stepper: { 'driver.IN1': 'D8', 'driver.IN2': 'D9', 'driver.IN3': 'D10', 'driver.IN4': 'D11', 'driver.GND': 'GND', 'driver.VCC': '5V' },
};

assert.deepEqual(rangkaian.map((r) => r.id).sort(), Object.keys(harus).sort());
for (const r of rangkaian) {
  const ada = Object.fromEntries(sambungan(r).map((s) => [`${s.bagian}.${s.kaki}`, [...s.pin, ...s.lewat.map((l) => `${l.pin}~${l.ohm}`)].join(' ')]));
  assert.deepEqual(ada, harus[r.id], r.id);

  const net = jaringan(r);
  assert.notEqual(net('5V'), net('GND'), `${r.id}: 5V dan GND terhubung singkat`);

  // Satu lubang hanya muat satu kaki atau satu ujung kabel.
  const ujung = [...r.kabel.flatMap((k) => [k.dari, k.ke]), ...r.bagian.flatMap((b) => Object.values(b.kaki).filter((t) => !t.startsWith(`${b.id}.`)))];
  const ganda = ujung.filter((t, i) => ujung.indexOf(t) !== i);
  assert.deepEqual(ganda, [], `${r.id}: lubang dipakai dua kali`);
  ujung.filter((t) => /^([a-j]|[bt][+-])\d+$/.test(t)).forEach((t) => assert.ok(+t.match(/\d+$/)![0] >= 1 && +t.match(/\d+$/)![0] <= 30, `${r.id}: ${t} di luar papan`));
  r.kode.split('\n').forEach((b) => assert.ok(b.length <= 44, `${r.id}: baris kode terlalu panjang untuk HP: ${b}`));
}
console.log(`${rangkaian.length} rangkaian benar`);
