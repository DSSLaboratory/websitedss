/**
 * Rangkaian Arduino dari Modul 1 dan 2 praktikum IoT, ditulis sebagai data: komponen, lubang breadboard, dan kabel.
 * Model 3D, simulasi, dan daftar sambungan semuanya membaca file ini. Setelah mengubahnya, jalankan:
 *   node scripts/cek_rangkaian.ts
 *
 * Titik: lubang breadboard "a1".."j30", rel "b+1"/"b-1" (bawah) dan "t+1"/"t-1" (atas),
 * pin Arduino "D2".."D13", "A0".."A5", "5V", "GND", atau kaki komponen di luar breadboard "lcd.SDA".
 */
export type Warna = 'merah' | 'hitam' | 'hijau' | 'kuning' | 'biru' | 'oranye' | 'ungu' | 'putih';
export interface Kabel {
  dari: string;
  ke: string;
  warna: Warna;
  jalur?: 'kanan' | 'kiri'; // memutar lewat sisi papan; tanpa ini kabel melengkung langsung
  lajur?: number; // 0 = paling dekat papan
  depan?: boolean; // masuk ke rel dari sisi depan breadboard, bukan dari ujungnya
  geser?: number; // ujung lengkungan digeser ke samping supaya tidak menutupi komponen
  tinggi?: number; // pengali tinggi lengkungan, untuk lewat di atas kabel lain
}
export interface Bagian {
  id: string;
  jenis: 'led' | 'resistor' | 'buzzer' | 'segmen' | 'servo' | 'driver' | 'tombol' | 'ldr' | 'suhu' | 'dht' | 'pir' | 'jarak' | 'lcd';
  nama: string;
  kaki: Record<string, string>; // nama kaki -> titik. "-" = tidak disambung
  ohm?: number;
  warna?: 'merah' | 'hijau' | 'biru';
}
export type Kontrol =
  | { jenis: 'geser'; kunci: string; label: string; min: number; max: number; awal: number; langkah?: number; satuan: string }
  | { jenis: 'tahan' | 'picu' | 'suara'; kunci: string; label: string; awal: number };
export interface Rangkaian {
  id: string;
  nama: string;
  arah: 'Input' | 'Output';
  modul: 'iot-2025-modul-1' | 'iot-2025-modul-2';
  ket: string;
  catatan?: string;
  breadboard: boolean;
  bagian: Bagian[];
  kabel: Kabel[];
  kontrol?: Kontrol;
  keluaran: 'serial' | 'lcd' | 'pin';
  kode: string;
}

// LED di pin 13 + resistor, dipakai di tiga rangkaian input.
const led13 = (kolom: number, warna: Bagian['warna']): Pick<Rangkaian, 'bagian' | 'kabel'> => ({
  bagian: [
    { id: 'led', jenis: 'led', nama: 'LED', warna, kaki: { 'kaki panjang (+)': `d${kolom}`, 'kaki pendek (−)': `d${kolom + 1}` } },
    { id: 'r1', jenis: 'resistor', nama: 'Resistor LED', ohm: 220, kaki: { 1: `b${kolom + 1}`, 2: `b-${kolom + 1}` } },
  ],
  kabel: [
    { dari: 'D13', ke: `a${kolom}`, warna: 'hijau' },
    { dari: 'GND', ke: 'b-9', warna: 'hitam' },
  ],
});
const daya = (lajur = 0): Kabel => ({ dari: '5V', ke: 'b+29', warna: 'merah', jalur: 'kanan', lajur });

const ldrLed = led13(13, 'hijau');
const dhtLed = led13(9 + 3, 'merah');
const tombolLed = led13(13, 'merah');

export const rangkaian: Rangkaian[] = [
  {
    id: 'cahaya',
    nama: 'Sensor cahaya',
    arah: 'Input',
    modul: 'iot-2025-modul-2',
    ket: 'Makin gelap, hambatan LDR makin besar dan tegangan di A0 turun. Di bawah 500, LED menyala.',
    breadboard: true,
    bagian: [
      { id: 'ldr', jenis: 'ldr', nama: 'Photoresistor (LDR)', kaki: { 'kaki 1': 'e24', 'kaki 2': 'e25' } },
      { id: 'r2', jenis: 'resistor', nama: 'Resistor pembagi tegangan', ohm: 10000, kaki: { 1: 'b25', 2: 'b28' } },
      ...ldrLed.bagian,
    ],
    kabel: [...ldrLed.kabel, daya(1), { dari: 'a24', ke: 'b+24', warna: 'merah' }, { dari: 'a28', ke: 'b-28', warna: 'hitam' }, { dari: 'A0', ke: 'a25', warna: 'kuning', jalur: 'kanan', lajur: 0 }],
    kontrol: { jenis: 'geser', kunci: 'cahaya', label: 'Cahaya', min: 0, max: 100, awal: 80, satuan: '%' },
    keluaran: 'pin',
    kode: `int ldrPin = A0;
int ledPin = 13;
int nilaiLDR = 0;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  nilaiLDR = analogRead(ldrPin);
  if (nilaiLDR < 500) {
    digitalWrite(ledPin, HIGH);
  } else {
    digitalWrite(ledPin, LOW);
  }
  delay(200);
}`,
  },
  {
    id: 'jarak',
    nama: 'Sensor jarak + LCD',
    arah: 'Input',
    modul: 'iot-2025-modul-2',
    ket: 'Sensor ultrasonik menghitung waktu pantulan, lalu hasilnya ditulis di LCD dalam cm dan inci.',
    breadboard: true,
    bagian: [
      { id: 'sonar', jenis: 'jarak', nama: 'Sensor ultrasonik HC-SR04', kaki: { VCC: 'j17', Trig: 'j16', Echo: 'j15', GND: 'j14' } },
      { id: 'lcd', jenis: 'lcd', nama: 'LCD I2C 16×2', kaki: { GND: 'lcd.GND', VCC: 'lcd.VCC', SDA: 'lcd.SDA', SCL: 'lcd.SCL' } },
    ],
    kabel: [
      { dari: 'D8', ke: 'f16', warna: 'hijau' },
      { dari: 'D9', ke: 'f15', warna: 'kuning' },
      { dari: 'g17', ke: 'b+17', warna: 'merah' },
      { dari: 'g14', ke: 'b-14', warna: 'hitam' },
      { dari: 'GND', ke: 'b-9', warna: 'hitam' },
      { dari: '5V', ke: 'b+4', warna: 'merah', jalur: 'kiri', lajur: 0, depan: true },
      { dari: 'b-1', ke: 'lcd.GND', warna: 'hitam', jalur: 'kiri', lajur: 2 },
      { dari: 'b+1', ke: 'lcd.VCC', warna: 'merah', jalur: 'kiri', lajur: 1 },
      { dari: 'A4', ke: 'lcd.SDA', warna: 'ungu', jalur: 'kiri', lajur: 1 },
      { dari: 'A5', ke: 'lcd.SCL', warna: 'putih', jalur: 'kiri', lajur: 2 },
    ],
    kontrol: { jenis: 'geser', kunci: 'jarak', label: 'Jarak benda', min: 2, max: 100, awal: 20, satuan: ' cm' },
    keluaran: 'lcd',
    kode: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
int trigPin = 8;
int echoPin = 9;
float distance;
float duration;

void setup() {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  lcd.init();
  lcd.backlight();
}

void loop() {
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  duration = pulseIn(echoPin, HIGH);
  distance = duration * 0.0343 / 2;

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(distance);
  lcd.print(" cm");
  lcd.setCursor(0, 1);
  lcd.print(distance / 2.54);
  lcd.print(" in");
  delay(100);
}`,
  },
  {
    id: 'tombol',
    nama: 'Tombol',
    arah: 'Input',
    modul: 'iot-2025-modul-2',
    ket: 'Tekan sekali LED menyala, tekan lagi LED mati. Kalau ditahan, LED berganti tiap 200 ms karena sketch terus membaca tombolnya.',
    catatan: 'Sketch ini memakai INPUT_PULLUP, resistor di dalam Arduino. Jadi tombol cukup disambung ke pin 2 dan GND.',
    breadboard: true,
    bagian: [{ id: 'tombol', jenis: 'tombol', nama: 'Push button', kaki: { A: 'e23', B: 'f23', C: 'e25', D: 'f25' } }, ...tombolLed.bagian],
    kabel: [...tombolLed.kabel, { dari: 'D2', ke: 'a23', warna: 'oranye' }, { dari: 'a25', ke: 'b-25', warna: 'hitam' }],
    kontrol: { jenis: 'tahan', kunci: 'tekan', label: 'Tekan tombol', awal: 0 },
    keluaran: 'pin',
    kode: `int button = 2;
int led = 13;
int nilaitombol;
int count;

void setup() {
  pinMode(button, INPUT_PULLUP);
  pinMode(led, OUTPUT);
}

void loop() {
  nilaitombol = digitalRead(button);
  if (nilaitombol == 0) {
    count++;
    delay(200);
    if (count == 1) {
      digitalWrite(led, HIGH);
    }
    if (count == 2) {
      digitalWrite(led, LOW);
      count = 0;
    }
  }
}`,
  },
  {
    id: 'dht',
    nama: 'Suhu DHT22 + LED',
    arah: 'Input',
    modul: 'iot-2025-modul-2',
    ket: 'DHT22 mengirim suhu dalam bentuk digital. Di atas 20 °C, LED menyala.',
    breadboard: true,
    bagian: [{ id: 'dht', jenis: 'dht', nama: 'Sensor DHT22', kaki: { VCC: 'e21', Data: 'e22', NC: 'e23', GND: 'e24' } }, ...dhtLed.bagian],
    kabel: [...dhtLed.kabel, daya(), { dari: 'a21', ke: 'b+21', warna: 'merah' }, { dari: 'D2', ke: 'a22', warna: 'kuning' }, { dari: 'a24', ke: 'b-24', warna: 'hitam' }],
    kontrol: { jenis: 'geser', kunci: 'suhu', label: 'Suhu ruang', min: 0, max: 50, awal: 18, langkah: 0.5, satuan: ' °C' },
    keluaran: 'serial',
    kode: `#include "DHT.h"
const int DHTPIN = 2;
const int LEDPIN = 13;
DHT dht(DHTPIN, DHT22);

void setup() {
  Serial.begin(9600);
  dht.begin();
  pinMode(LEDPIN, OUTPUT);
}

void loop() {
  float suhu = dht.readTemperature();
  Serial.print("Suhu: ");
  Serial.print(suhu);
  Serial.println(" C");
  if (suhu > 20) {
    digitalWrite(LEDPIN, HIGH);
  } else {
    digitalWrite(LEDPIN, LOW);
  }
  delay(2000);
}`,
  },
  {
    id: 'suhu',
    nama: 'Suhu analog',
    arah: 'Input',
    modul: 'iot-2025-modul-2',
    ket: 'Sensor mengubah suhu menjadi tegangan. Arduino membacanya di A0, lalu sketch menghitung derajatnya.',
    catatan: 'Rumus di sketch ini berlaku untuk TMP36, sensor suhu yang tersedia di Tinkercad. LM35 butuh rumus lain.',
    breadboard: true,
    bagian: [{ id: 'suhu', jenis: 'suhu', nama: 'Sensor suhu TMP36', kaki: { VCC: 'e20', Out: 'e21', GND: 'e22' } }],
    kabel: [
      { dari: 'GND', ke: 'b-12', warna: 'hitam' },
      daya(1),
      { dari: 'a20', ke: 'b+20', warna: 'merah' },
      { dari: 'A0', ke: 'a21', warna: 'biru', jalur: 'kanan', lajur: 0 },
      { dari: 'a22', ke: 'b-22', warna: 'hitam' },
    ],
    kontrol: { jenis: 'geser', kunci: 'suhu', label: 'Suhu ruang', min: -10, max: 60, awal: 25, satuan: ' °C' },
    keluaran: 'serial',
    kode: `void setup() {
  Serial.begin(9600);
}

void loop() {
  float Vol = analogRead(A0);
  Serial.println(
    (100.0/205.0)*(Vol-153.0)+25.0);
  delay(500);
}`,
  },
  {
    id: 'gerak',
    nama: 'Sensor gerak (PIR)',
    arah: 'Input',
    modul: 'iot-2025-modul-2',
    ket: 'PIR mendeteksi perubahan inframerah. Saat ada yang lewat, pin 12 bernilai 1.',
    breadboard: true,
    bagian: [{ id: 'pir', jenis: 'pir', nama: 'Sensor PIR', kaki: { Sinyal: 'j14', VCC: 'j13', GND: 'j12' } }],
    kabel: [{ dari: 'D12', ke: 'f14', warna: 'hijau' }, { dari: 'g13', ke: 'b+13', warna: 'merah' }, { dari: 'g12', ke: 'b-12', warna: 'hitam' }, { dari: 'GND', ke: 'b-9', warna: 'hitam' }, daya()],
    kontrol: { jenis: 'picu', kunci: 'gerak', label: 'Lewat di depan sensor', awal: 0 },
    keluaran: 'serial',
    kode: `#define PirPin 12
int motion;

void setup() {
  Serial.begin(9600);
  pinMode(PirPin, INPUT);
}

void loop() {
  motion = digitalRead(PirPin);
  if (motion == 1) {
    Serial.println("There is a Motion...");
  } else {
    Serial.println("There is no Motion...");
  }
  delay(500);
}`,
  },
  {
    id: 'led',
    nama: 'LED',
    arah: 'Output',
    modul: 'iot-2025-modul-1',
    ket: 'Pin 8 diberi HIGH satu detik, lalu LOW satu detik.',
    catatan: 'Kaki panjang LED ke pin digital, kaki pendek ke GND. Resistor membatasi arus supaya LED tidak rusak.',
    breadboard: true,
    bagian: [
      { id: 'led', jenis: 'led', nama: 'LED', warna: 'biru', kaki: { 'kaki panjang (+)': 'd18', 'kaki pendek (−)': 'd19' } },
      { id: 'r1', jenis: 'resistor', nama: 'Resistor LED', ohm: 220, kaki: { 1: 'b19', 2: 'b-19' } },
    ],
    kabel: [{ dari: 'D8', ke: 'a18', warna: 'hijau' }, { dari: 'GND', ke: 'b-12', warna: 'hitam' }],
    keluaran: 'pin',
    kode: `void setup() {
  pinMode(8, OUTPUT);
}

void loop() {
  digitalWrite(8, HIGH);
  delay(1000);
  digitalWrite(8, LOW);
  delay(1000);
}`,
  },
  {
    id: 'buzzer',
    nama: 'Buzzer',
    arah: 'Output',
    modul: 'iot-2025-modul-1',
    ket: 'Berbunyi 1000 Hz tiga kali, masing-masing satu detik, lalu diam lima detik.',
    breadboard: true,
    bagian: [{ id: 'buzzer', jenis: 'buzzer', nama: 'Buzzer', kaki: { '+': 'e21', '−': 'e24' } }],
    kabel: [{ dari: 'D2', ke: 'a21', warna: 'hijau' }, { dari: 'a24', ke: 'b-24', warna: 'hitam' }, { dari: 'GND', ke: 'b-12', warna: 'hitam' }],
    kontrol: { jenis: 'suara', kunci: 'suara', label: 'Nyalakan suara', awal: 0 },
    keluaran: 'pin',
    kode: `int timeDelay = 1000;

void setup() {
  pinMode(2, OUTPUT);
}

void loop() {
  int hitung = 0;
  while (hitung < 3) {
    tone(2, 1000);
    delay(timeDelay);
    noTone(2);
    delay(timeDelay);
    hitung++;
  }
  delay(5000);
}`,
  },
  {
    id: 'segmen',
    nama: 'Seven segment',
    arah: 'Output',
    modul: 'iot-2025-modul-1',
    ket: 'Tujuh LED kecil membentuk angka. Jenisnya common anode, jadi segmen menyala saat pinnya LOW.',
    breadboard: true,
    bagian: [
      { id: 'segmen', jenis: 'segmen', nama: 'Seven segment (common anode)', kaki: { e: 'c14', d: 'c15', COM: 'c16', c: 'c17', dp: 'c18', g: 'g14', f: 'g15', COM2: 'g16', a: 'g17', b: 'g18' } },
      { id: 'r1', jenis: 'resistor', nama: 'Resistor', ohm: 220, kaki: { 1: 'a16', 2: 'b+16' } },
    ],
    kabel: [
      { dari: 'D10', ke: 'a14', warna: 'biru' },
      { dari: 'D9', ke: 'a15', warna: 'kuning' },
      { dari: 'D8', ke: 'a17', warna: 'hijau' },
      { dari: 'D13', ke: 'a18', warna: 'putih', tinggi: 2 },
      { dari: 'D12', ke: 'j14', warna: 'oranye', geser: -17 },
      { dari: 'D11', ke: 'j15', warna: 'ungu', geser: -10 },
      { dari: 'D6', ke: 'j17', warna: 'biru', geser: 13 },
      { dari: 'D7', ke: 'j18', warna: 'hijau', geser: 22, tinggi: 1.35 },
      daya(),
    ],
    kontrol: { jenis: 'geser', kunci: 'angka', label: 'Angka', min: 0, max: 9, awal: 1, satuan: '' },
    keluaran: 'pin',
    kode: `const int A = 6, B = 7, C = 8, D = 9;
const int E = 10, F = 11, G = 12;
const int DP = 13;

void setup() {
  for (int p = 6; p <= 13; p++) {
    pinMode(p, OUTPUT);
  }
}

void loop() {
  // LOW = menyala (common anode)
  digitalWrite(A, HIGH);
  digitalWrite(B, LOW);
  digitalWrite(C, LOW);
  digitalWrite(D, HIGH);
  digitalWrite(E, HIGH);
  digitalWrite(F, HIGH);
  digitalWrite(G, HIGH);
  digitalWrite(DP, HIGH);
  delay(1000);
}`,
  },
  {
    id: 'servo',
    nama: 'Motor servo',
    arah: 'Output',
    modul: 'iot-2025-modul-1',
    ket: 'Servo berhenti di 0°, 90°, lalu 180°, masing-masing satu detik.',
    breadboard: false,
    bagian: [{ id: 'servo', jenis: 'servo', nama: 'Motor servo', kaki: { 'GND (cokelat)': 'servo.GND', 'VCC (merah)': 'servo.VCC', 'Sinyal (oranye)': 'servo.SIG' } }],
    kabel: [{ dari: 'GND', ke: 'servo.GND', warna: 'hitam' }, { dari: 'D9', ke: 'servo.SIG', warna: 'oranye' }, { dari: '5V', ke: 'servo.VCC', warna: 'merah', jalur: 'kanan' }],
    keluaran: 'pin',
    kode: `#include <Servo.h>
Servo myservo;
int kondisi = 0;

void setup() {
  myservo.attach(9);
}

void loop() {
  if (kondisi == 0) {
    myservo.write(0);
  } else if (kondisi == 1) {
    myservo.write(90);
  } else {
    myservo.write(180);
  }
  delay(1000);
  kondisi++;
  if (kondisi > 2) {
    kondisi = 0;
  }
}`,
  },
  {
    id: 'stepper',
    nama: 'Motor stepper',
    arah: 'Output',
    modul: 'iot-2025-modul-1',
    ket: 'Berputar 1024 langkah (180°) searah jarum jam, lalu kembali. Kecepatannya 10 RPM.',
    catatan: 'Pin 8–11 masuk berurutan ke IN1–IN4. Urutan 8, 10, 9, 11 hanya ditulis di sketch, karena library Stepper.h memakai urutan fase yang berbeda.',
    breadboard: false,
    bagian: [
      {
        id: 'driver',
        jenis: 'driver',
        nama: 'Driver ULN2003 + motor 28BYJ-48',
        kaki: { IN1: 'driver.IN1', IN2: 'driver.IN2', IN3: 'driver.IN3', IN4: 'driver.IN4', GND: 'driver.GND', VCC: 'driver.VCC' },
      },
    ],
    kabel: [
      { dari: 'D8', ke: 'driver.IN1', warna: 'biru' },
      { dari: 'D9', ke: 'driver.IN2', warna: 'hijau' },
      { dari: 'D10', ke: 'driver.IN3', warna: 'kuning' },
      { dari: 'D11', ke: 'driver.IN4', warna: 'oranye' },
      { dari: 'GND', ke: 'driver.GND', warna: 'hitam' },
      { dari: '5V', ke: 'driver.VCC', warna: 'merah', jalur: 'kanan' },
    ],
    keluaran: 'serial',
    kode: `#include <Stepper.h>
const int stepsPerRevolution = 2048;
Stepper myStepper(stepsPerRevolution,
                  8, 10, 9, 11);

void setup() {
  myStepper.setSpeed(10);
  Serial.begin(9600);
}

void loop() {
  Serial.println("Searah jarum jam");
  myStepper.step(1024);
  delay(1000);
  Serial.println("Berlawanan arah");
  myStepper.step(-1024);
  delay(1000);
}`,
  },
];

/** Lubang yang terhubung di dalam breadboard punya nama simpul yang sama. */
const simpul = (titik: string) => {
  const lubang = titik.match(/^([a-j])(\d+)$/);
  if (lubang) return `${lubang[1] <= 'e' ? 'bawah' : 'atas'}${lubang[2]}`;
  const rel = titik.match(/^([bt][+-])\d+$/);
  return rel ? rel[1] : titik;
};

/** Kelompokkan semua titik yang tersambung kabel. Resistor sengaja tidak disatukan. */
export function jaringan(r: Rangkaian) {
  const induk = new Map<string, string>();
  const akar = (t: string): string => {
    const p = induk.get(t) ?? t;
    return p === t ? t : akar(p);
  };
  const satukan = (a: string, b: string) => induk.set(akar(simpul(a)), akar(simpul(b)));
  r.kabel.forEach((k) => satukan(k.dari, k.ke));
  // Di dalam push button, kaki A-B dan C-D selalu terhubung.
  r.bagian.filter((b) => b.jenis === 'tombol').forEach((b) => (satukan(b.kaki.A, b.kaki.B), satukan(b.kaki.C, b.kaki.D)));
  return (titik: string) => akar(simpul(titik));
}

const PIN = ['5V', 'GND', ...Array.from({ length: 14 }, (_, i) => `D${i}`), ...Array.from({ length: 6 }, (_, i) => `A${i}`)];
export const namaPin = (p: string) => (p.startsWith('D') ? `Pin ${p.slice(1)}` : p);

/** Pin Arduino yang dicapai tiap kaki komponen, langsung atau lewat satu resistor. */
export function sambungan(r: Rangkaian) {
  const net = jaringan(r);
  const pinDi = (titik: string) => PIN.filter((p) => net(p) === net(titik));
  const tahanan = r.bagian.filter((b) => b.jenis === 'resistor');
  return r.bagian
    .filter((b) => b.jenis !== 'resistor')
    .flatMap((b) =>
      Object.entries(b.kaki).map(([kaki, titik]) => {
        const pin = pinDi(titik);
        const lewat = tahanan.flatMap((t) => {
          const [u1, u2] = [t.kaki[1], t.kaki[2]];
          const seberang = net(u1) === net(titik) ? u2 : net(u2) === net(titik) ? u1 : null;
          return seberang ? pinDi(seberang).map((p) => ({ pin: p, ohm: t.ohm! })) : [];
        });
        return { bagian: b.id, nama: b.nama, kaki, pin, lewat };
      }),
    );
}

export const tulisOhm = (o: number) => (o >= 1000 ? `${o / 1000} kΩ` : `${o} Ω`);
