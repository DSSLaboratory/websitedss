/** Sketch tiap rangkaian sebagai generator: `yield ms` = delay(ms). Papan menjalankannya dengan waktu simulasi. */
export type Masukan = Record<string, number>;

export class Papan {
  pin = new Array<number>(14).fill(0);
  serial: string[] = [];
  lcd = ['', ''];
  nada = 0; // Hz, 0 = diam
  sudut = 0; // derajat servo
  langkah = 0; // posisi stepper
  berputar = false;
  jalan = false;
  analog = 0; // hasil analogRead terakhir
  #sketsa: Generator<number, void> | null = null;
  #sisa = 0;
  #id: string;
  masuk: Masukan;

  constructor(id: string, masuk: Masukan) {
    this.#id = id;
    this.masuk = masuk;
  }
  mulai() {
    this.berhenti();
    this.jalan = true;
    this.#sketsa = sketsa[this.#id](this);
  }
  berhenti() {
    this.jalan = false;
    this.#sketsa = null;
    this.#sisa = 0;
    this.pin.fill(0);
    this.serial = [];
    this.lcd = ['', ''];
    this.nada = this.sudut = this.langkah = this.analog = 0;
    this.berputar = false;
  }
  maju(ms: number) {
    if (!this.#sketsa) return;
    this.#sisa -= ms;
    while (this.#sisa <= 0) {
      const { value, done } = this.#sketsa.next();
      if (done) return;
      this.#sisa += Math.max(1, value);
    }
  }
  cetak(baris: string) {
    this.serial = [...this.serial.slice(-5), baris];
  }
}

/** Bagian analog: tegangan 0-5 V dibaca sebagai 0-1023. */
export const bacaCahaya = (persen: number) => {
  const ldr = 100_000 * 0.01 ** (persen / 100); // 100 kΩ saat gelap, 1 kΩ saat terang
  return Math.floor((1023 * 10_000) / (10_000 + ldr));
};
export const bacaSuhu = (c: number) => Math.floor(((c * 0.01 + 0.5) / 5) * 1024); // TMP36: 500 mV + 10 mV/°C

/** Segmen a-g yang menyala untuk angka 0-9. */
export const ANGKA = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];

const sketsa: Record<string, (p: Papan) => Generator<number, void>> = {
  *led(p) {
    for (;;) {
      p.pin[8] = 1;
      yield 1000;
      p.pin[8] = 0;
      yield 1000;
    }
  },
  *buzzer(p) {
    for (;;) {
      for (let hitung = 0; hitung < 3; hitung++) {
        p.nada = 1000;
        p.pin[2] = 1;
        yield 1000;
        p.nada = 0;
        p.pin[2] = 0;
        yield 1000;
      }
      yield 5000;
    }
  },
  *segmen(p) {
    for (;;) {
      [...'abcdefg'].forEach((s, i) => (p.pin[6 + i] = ANGKA[p.masuk.angka].includes(s) ? 0 : 1));
      p.pin[13] = 1;
      yield 100;
    }
  },
  *servo(p) {
    for (;;)
      for (const sudut of [0, 90, 180]) {
        p.sudut = sudut;
        yield 1000;
      }
  },
  *stepper(p) {
    const LANGKAH_PER_MS = (2048 * 10) / 60_000; // setSpeed(10)
    for (;;)
      for (const [pesan, arah] of [['Searah jarum jam', 1], ['Berlawanan arah', -1]] as const) {
        p.cetak(pesan);
        p.berputar = true;
        for (let n = 0; n < 1024; n += 4) {
          p.langkah += 4 * arah;
          yield 4 / LANGKAH_PER_MS;
        }
        p.berputar = false;
        yield 1000;
      }
  },
  *cahaya(p) {
    for (;;) {
      p.analog = bacaCahaya(p.masuk.cahaya);
      p.pin[13] = p.analog < 500 ? 1 : 0;
      yield 200;
    }
  },
  *suhu(p) {
    for (;;) {
      p.analog = bacaSuhu(p.masuk.suhu);
      p.cetak(((100 / 205) * (p.analog - 153) + 25).toFixed(2));
      yield 500;
    }
  },
  *dht(p) {
    for (;;) {
      p.cetak(`Suhu: ${p.masuk.suhu.toFixed(2)} C`);
      p.pin[13] = p.masuk.suhu > 20 ? 1 : 0;
      yield 2000;
    }
  },
  *gerak(p) {
    for (;;) {
      p.pin[12] = p.masuk.gerak;
      p.cetak(p.masuk.gerak ? 'There is a Motion...' : 'There is no Motion...');
      yield 500;
    }
  },
  *jarak(p) {
    for (;;) {
      const duration = Math.round((2 * p.masuk.jarak) / 0.0343); // pulseIn: bilangan bulat mikrodetik
      const distance = (duration * 0.0343) / 2;
      p.lcd = [`${distance.toFixed(2)} cm`, `${(distance / 2.54).toFixed(2)} in`];
      yield 100;
    }
  },
  *tombol(p) {
    let count = 0;
    for (;;) {
      p.pin[2] = p.masuk.tekan ? 0 : 1; // INPUT_PULLUP: ditekan = 0
      if (p.pin[2] === 0) {
        count++;
        yield 200;
        if (count === 1) p.pin[13] = 1;
        if (count === 2) {
          p.pin[13] = 0;
          count = 0;
        }
      }
      yield 10;
    }
  },
};
