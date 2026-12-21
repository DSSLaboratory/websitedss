import type { Bab } from '../soal';

export default {
  'iot-2025-modul-1': {
    simulator: [
      { sub: '1.2.2', daftar: [['led', 'LED berkedip']] },
      { sub: '1.2.8', daftar: [['led', 'LED'], ['buzzer', 'Buzzer'], ['segmen', 'Seven segment'], ['stepper', 'Stepper motor'], ['servo', 'Servo']] },
    ],
    latihan: [
      { sub: '1.2.2', tanya: 'Arduino dibiarkan menyala satu jam. Berapa kali `pinMode` dijalankan?', kode: `void setup() {\n  pinMode(8, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(8, HIGH);\n  delay(500);\n  digitalWrite(8, LOW);\n  delay(500);\n}`, pilihan: ['Satu kali', 'Setiap setengah detik', 'Setiap satu detik', 'Dua kali'], petunjuk: 'Lihat perintah itu ada di dalam fungsi yang mana.', kenapa: '`setup()` hanya berjalan sekali saat Arduino dihidupkan. Yang berulang adalah isi `loop()`.' },
      { sub: '1.2.6', tanya: 'Tanda apa yang wajib ada di akhir baris perintah?', kode: `digitalWrite(ledPin, HIGH)____`, isi: [';'], petunjuk: 'Namanya semicolon.', kenapa: 'Titik koma memberi tahu kompiler bahwa satu perintah sudah selesai.' },
      { sub: '1.2.7', tanya: 'Potensiometer memberi tegangan yang bisa bernilai berapa saja antara 0 dan 5 volt. Fungsi pin mana yang dipakai untuk membacanya?', pilihan: ['Analog input', 'Digital input', 'PWM output', 'Serial communication'], petunjuk: 'Digital hanya mengenal dua keadaan.', kenapa: 'Analog input mengubah tegangan yang berubah-ubah menjadi angka. Digital input hanya tahu ada atau tidak ada tegangan.' },
      { sub: '1.2.8', tanya: 'Pin 8 dipakai untuk menyalakan LED. Lengkapi modenya.', kode: `void setup() {\n  pinMode(8, ____);\n}`, isi: ['OUTPUT'], petunjuk: 'LED menerima perintah dari Arduino. Tulis dengan huruf besar semua.', kenapa: 'Arduino mengirim sinyal keluar ke LED, jadi pinnya `OUTPUT`.' },
      { sub: '1.2.8', tanya: 'Seven segment common anode harus menampilkan angka 1. Nilai apa yang dikirim ke segmen B dan C?', pilihan: ['LOW', 'HIGH', '5', '1000'], petunjuk: 'Common anode bersifat active low.', kenapa: 'Pada common anode, segmen menyala saat diberi LOW. Segmen lain diberi HIGH supaya mati.' },
      { sub: '1.2.8', tanya: 'Satu putaran penuh stepper 28BYJ-48 butuh 2048 langkah. Berapa langkah untuk 180 derajat searah jarum jam?', kode: `myStepper.step(____);`, isi: ['1024'], petunjuk: '180 derajat adalah setengah putaran.', kenapa: 'Setengah dari 2048 adalah 1024. Nilai negatif memutar ke arah sebaliknya.' },
    ],
    kuis: [
      { sub: '1.2.2', tanya: 'Berapa lama jeda dari `delay(500)`?', pilihan: ['Setengah detik', '5 detik', '500 detik', '5 milidetik'], kenapa: 'Satuannya milidetik. 1 detik = 1000 milidetik, jadi 500 berarti setengah detik.' },
      { sub: '1.2.6', tanya: 'Penulisan mana yang benar?', pilihan: ['`digitalWrite(13, HIGH);`', '`digitalwrite(13, HIGH);`', '`DigitalWrite(13, high);`', '`digitalWrite(13, HIGH)`'], kenapa: 'Bahasa Arduino membedakan huruf besar dan kecil, dan tiap perintah ditutup titik koma.' },
      { sub: '1.2.7', tanya: 'Apa yang dilakukan PWM?', pilihan: ['Meniru sinyal analog dengan menghidup-matikan sinyal sangat cepat', 'Mengubah tegangan menjadi angka', 'Mengirim teks ke layar', 'Menyimpan data saat Arduino mati'], kenapa: 'Lebar pulsanya diatur, sehingga daya rata-rata yang sampai ke perangkat ikut berubah.' },
      { sub: '1.2.8', tanya: 'Kaki LED yang panjang disambungkan ke mana?', pilihan: ['Pin digital', 'GND', 'Pin reset', 'Kaki pendek LED lain'], kenapa: 'Kaki panjang adalah kaki positif. Kaki pendek disambungkan ke GND. Kalau terbalik, LED tidak menyala.' },
      { sub: '1.2.8', tanya: 'Kenapa LED dipasang bersama resistor?', pilihan: ['Supaya arusnya tidak berlebihan', 'Supaya warnanya berubah', 'Supaya LED bisa berkedip', 'Supaya kabelnya lebih pendek'], kenapa: 'Kemampuan arus tiap pin Arduino terbatas. Resistor menahan arus supaya LED dan pinnya aman.' },
      { sub: '1.2.8', tanya: 'Apa arti `tone(2, 1000);`?', pilihan: ['Pin 2 mengeluarkan suara 1000 Hz', 'Buzzer berbunyi 2 detik', 'Buzzer berbunyi 1000 kali', 'Pin 1000 berbunyi 2 kali'], kenapa: 'Angka pertama adalah pinnya, angka kedua frekuensinya. Suara berhenti setelah `noTone(2)`.' },
      { sub: '1.2.8', tanya: 'Apa kelebihan LCD I2C dibanding LCD 1602 biasa?', pilihan: ['Hanya butuh 2 pin data', 'Tidak butuh listrik', 'Bisa menampilkan video', 'Tidak butuh library'], kenapa: 'LCD I2C hanya memakai SDA dan SCL untuk data, sedangkan LCD biasa butuh sedikitnya 6 pin digital.' },
      { sub: '1.2.8', tanya: 'Di Arduino Uno, pin SDA dan SCL ada di mana?', pilihan: ['A4 dan A5', 'A0 dan A1', 'Pin 0 dan 1', 'Pin 9 dan 10'], kenapa: 'SDA di A4 untuk data, SCL di A5 untuk sinyal detak.' },
      { sub: '1.2.8', tanya: 'Apa yang dilakukan `myStepper.step(-1024);`?', pilihan: ['Memutar setengah putaran berlawanan arah jarum jam', 'Memutar satu putaran searah jarum jam', 'Menghentikan motor', 'Memperlambat motor'], kenapa: '1024 langkah adalah setengah putaran. Tanda negatif membalik arahnya.' },
      { sub: '1.2.8', tanya: 'Kabel sinyal servo harus disambungkan ke pin yang seperti apa?', pilihan: ['Pin yang mendukung PWM, bertanda ~', 'Pin 5V', 'Pin GND', 'Sembarang pin analog'], kenapa: 'Sudut servo ditentukan oleh lebar pulsa, jadi pinnya harus bisa mengeluarkan PWM.' },
    ],
  },
  'iot-2025-modul-2': {
    simulator: [
      { sub: '2.2.1', daftar: [['jarak', 'Sensor jarak'], ['gerak', 'Sensor gerak (PIR)'], ['cahaya', 'Sensor cahaya'], ['suhu', 'Suhu analog'], ['dht', 'DHT22'], ['tombol', 'Push button']] },
      { sub: '2.3', daftar: [['jarak', 'Sensor jarak dan LCD']] },
    ],
    latihan: [
      { sub: '2.2.1', tanya: 'Lengkapi rumus jarak dari sensor ultrasonik.', kode: `jarak = durasi * 0.034 / ____;`, isi: ['2'], petunjuk: 'Gelombangnya pergi ke benda, lalu kembali.', kenapa: 'Durasi yang terukur adalah waktu pergi dan pulang, jadi jaraknya dibagi 2.' },
      { sub: '2.2.1', tanya: 'Sensor ultrasonik mengukur durasi 1000 mikrodetik. Berapa jarak bendanya?', pilihan: ['17 cm', '34 cm', '1000 cm', '3,4 cm'], petunjuk: 'Pakai S = (0,034 x t) / 2.', kenapa: '0,034 x 1000 = 34, lalu dibagi 2 menjadi 17 cm.' },
      { sub: '2.2.1', tanya: 'Photoresistor memberi nilai yang berubah-ubah. Fungsi apa yang membacanya?', kode: `nilaiLDR = ____(A0);`, isi: ['analogRead'], petunjuk: 'Perhatikan huruf besar di tengahnya.', kenapa: '`analogRead` memberi angka 0 sampai 1023. `digitalRead` hanya memberi 0 atau 1.' },
      { sub: '2.2.1', tanya: 'Kapan sensor PIR memberi sinyal?', pilihan: ['Saat radiasi inframerah di sekitarnya berubah', 'Saat ruangan menjadi gelap', 'Saat ada suara keras', 'Saat suhu turun di bawah nol'], petunjuk: 'PIR adalah singkatan dari Passive Infrared Receiver.', kenapa: 'Orang yang bergerak membuat radiasi inframerah di area sensor berubah.' },
      { sub: '2.3', tanya: 'Susun cara kerja alat ukur jarak dengan LCD.', urut: ['Pin Trigger diberi HIGH selama 10 mikrodetik', 'Sensor memancarkan gelombang ultrasonik', 'Pin Echo menerima gelombang pantul', 'Arduino menghitung jarak dari durasinya', 'LCD menampilkan jaraknya'], petunjuk: 'Sensor baru bekerja setelah dipicu.', kenapa: 'Input diukur dulu oleh sensor, diolah Arduino, lalu ditampilkan oleh LCD sebagai output.' },
    ],
    kuis: [
      { sub: '2.2.1', tanya: 'Berapa frekuensi gelombang yang umum dipakai HC-SR04?', pilihan: ['40.000 Hz', '20 Hz', '1.000 Hz', '2,4 GHz'], kenapa: 'HC-SR04 memakai 40 kHz. Manusia tidak bisa mendengarnya karena sudah di atas 20.000 Hz.' },
      { sub: '2.2.1', tanya: 'Untuk apa `pulseIn(pEcho, HIGH)`?', pilihan: ['Mengukur berapa lama pin Echo bernilai HIGH', 'Mengirim gelombang ultrasonik', 'Menghitung jarak dalam sentimeter', 'Menyalakan sensor'], kenapa: 'Hasilnya durasi dalam mikrodetik. Jaraknya masih harus dihitung sendiri dengan rumus.' },
      { sub: '2.2.1', tanya: 'Nilai LDR yang terbaca 300. Apa yang terjadi pada LED?', kode: `if (nilaiLDR < 500) {\n  digitalWrite(ledPin, HIGH);\n} else {\n  digitalWrite(ledPin, LOW);\n}`, pilihan: ['Menyala', 'Mati', 'Berkedip', 'Tidak berubah'], kenapa: '300 kurang dari 500, jadi yang dijalankan adalah `HIGH`.' },
      { sub: '2.2.1', tanya: 'Pada sketch PIR, apa arti `motion == 1`?', pilihan: ['Ada gerakan', 'Tidak ada gerakan', 'Sensor rusak', 'Jaraknya 1 cm'], kenapa: 'Sensor mengirim sinyal ke Arduino saat gerakan terdeteksi, dan terbaca sebagai 1.' },
      { sub: '2.2.1', tanya: 'Apa yang bisa diukur DHT22?', pilihan: ['Suhu dan kelembapan', 'Suhu dan jarak', 'Cahaya dan kelembapan', 'Gerakan dan suhu'], kenapa: 'DHT22 mengolah suhu dan kelembapan di dalam sensornya, lalu mengirimnya sebagai data digital.' },
      { sub: '2.2.1', tanya: 'Suhu yang terbaca tepat 20,0. Bagaimana LED-nya?', kode: `if (suhu > 20) {\n  digitalWrite(LEDPIN, HIGH);\n} else {\n  digitalWrite(LEDPIN, LOW);\n}`, pilihan: ['Mati', 'Menyala', 'Berkedip', 'Menampilkan error'], kenapa: '`>` berarti harus lebih besar dari 20. Nilai 20 tepat masuk ke bagian `else`.' },
      { sub: '2.2.1', tanya: 'Apa yang dimaksud pin input dalam keadaan floating?', pilihan: ['Tidak tersambung ke mana pun, jadi nilainya berubah-ubah', 'Tersambung ke 5V terus-menerus', 'Sedang mengirim sinyal PWM', 'Rusak dan harus diganti'], kenapa: 'Resistor pull-up atau pull-down dipasang supaya nilainya tetap jelas saat tombol tidak ditekan.' },
      { sub: '2.2.1', tanya: 'Tombol ditekan sekali, tetapi terbaca beberapa kali. Apa nama gejalanya?', pilihan: ['Bouncing', 'Floating', 'Pull-up', 'Timeout'], kenapa: 'Kontak tombol bergetar sesaat waktu ditekan. Cara mudah mengatasinya adalah memberi `delay()` singkat.' },
      { sub: '2.2.1', tanya: 'Pin dipasang dengan `INPUT_PULLUP` dan tombolnya tersambung ke GND. Berapa nilai yang terbaca saat tombol tidak ditekan?', pilihan: ['1 (HIGH)', '0 (LOW)', 'Berubah-ubah', '512'], kenapa: 'Resistor di dalam Arduino menarik pin ke HIGH. Saat ditekan, pin tersambung ke GND dan terbaca 0.' },
      { sub: '2.3', tanya: 'Pada alat ukur jarak, apa peran LCD?', pilihan: ['Output', 'Input', 'Pengolah data', 'Sumber listrik'], kenapa: 'Sensor memberi input, Arduino mengolah, dan LCD menyampaikan hasilnya.' },
    ],
  },
  'iot-2025-modul-3': {
    simulator: [{ sub: '3.2.6', daftar: [['buzzer', 'Buzzer']] }],
    latihan: [
      { sub: '3.2.2', tanya: 'Pin TXD di HC-05 mengirim data. Ke mana pin itu disambungkan?', pilihan: ['Pin RX di Arduino', 'Pin TX di Arduino', 'Pin 5V', 'Pin GND'], petunjuk: 'Yang mengirim harus bertemu yang menerima.', kenapa: 'TX berarti mengirim dan RX berarti menerima, jadi sambungannya menyilang.' },
      { sub: '3.2.4', tanya: 'Susun langkah menghubungkan HP dengan HC-05.', urut: ['Instal aplikasi Serial Bluetooth Terminal', 'Aktifkan Bluetooth di HP', 'Buka menu Perangkat di aplikasi', 'Ketuk nama HC-05', 'Kirim perintah ke Arduino'], petunjuk: 'Perintah baru bisa dikirim setelah tersambung.', kenapa: 'Aplikasi dan Bluetooth disiapkan dulu, HC-05 dipilih, lalu perintah dikirim.' },
      { sub: '3.2.6', tanya: 'Sebelum dibaca, program harus memeriksa apakah ada data yang masuk. Lengkapi kodenya.', kode: `if (bluetooth.____()) {\n  char data = bluetooth.read();\n}`, isi: ['available'], petunjuk: 'Bahasa Inggris dari "tersedia".', kenapa: '`available()` memberi jumlah data yang menunggu. Kalau nol, tidak ada yang perlu dibaca.' },
    ],
    kuis: [
      { sub: '3.2.1', tanya: 'Di frekuensi berapa Bluetooth pada HC-05 bekerja?', pilihan: ['2,4 GHz', '40 kHz', '5 GHz', '9600 Hz'], kenapa: 'Bluetooth memakai gelombang radio 2,4 GHz untuk jarak dekat.' },
      { sub: '3.2.2', tanya: 'Berapa baud rate bawaan HC-05 dalam mode data?', pilihan: ['9600 bps', '38400 bps', '115200 bps', '2400 bps'], kenapa: 'Mode data memakai 9600 bps, sedangkan mode perintah memakai 38400 bps.' },
      { sub: '3.2.2', tanya: 'Apa yang terjadi kalau pin Key/EN diberi HIGH?', pilihan: ['HC-05 masuk ke mode perintah', 'HC-05 mati', 'HC-05 tersambung ke HP', 'HC-05 pindah ke WiFi'], kenapa: 'Mode perintah dipakai untuk mengubah pengaturan modul dengan perintah AT.' },
      { sub: '3.2.2', tanya: 'Untuk apa mode perintah (AT) dipakai?', pilihan: ['Mengubah pengaturan HC-05', 'Mengirim data sensor ke HP', 'Menghemat baterai', 'Memutar musik'], kenapa: 'Pertukaran data sehari-hari memakai mode data. Mode perintah hanya untuk pengaturan.' },
      { sub: '3.2.2', tanya: 'Apa guna pin State?', pilihan: ['Memberi tahu modul sedang tersambung atau tidak', 'Mengirim data keluar', 'Menerima data', 'Menerima daya 5V'], kenapa: 'Pin State memberi informasi status sambungan.' },
      { sub: '3.2.4', tanya: 'LED di HC-05 berkedip setelah dinyalakan. Apa artinya?', pilihan: ['Modulnya siap ditemukan', 'Modulnya rusak', 'Dayanya kurang', 'Datanya sedang dihapus'], kenapa: 'LED yang berkedip menandakan modul bisa dicari dari HP.' },
      { sub: '3.2.5', tanya: 'Modul mana yang memakai WiFi?', pilihan: ['ESP8266', 'HC-05', 'NRF24L01', 'HC-SR04'], kenapa: 'HC-05 memakai Bluetooth, NRF24L01 memakai radio 2,4 GHz, dan HC-SR04 adalah sensor jarak.' },
      { sub: '3.2.6', tanya: 'Pada `SoftwareSerial bluetooth(10, 11);`, pin 10 dipakai untuk apa?', pilihan: ['RX, menerima data', 'TX, mengirim data', 'Daya 5V', 'Buzzer'], kenapa: 'Urutannya RX lalu TX. Jadi pin 10 menerima dan pin 11 mengirim.' },
      { sub: '3.2.6', tanya: 'HP mengirim karakter 1. Apa yang terjadi?', kode: `if (data == '1') {\n  digitalWrite(pinBuzzer, HIGH);\n  bluetooth.println("Buzzer ON");\n}\nif (data == '2') {\n  digitalWrite(pinBuzzer, LOW);\n  bluetooth.println("Buzzer OFF");\n}`, pilihan: ['Buzzer menyala dan HP menerima "Buzzer ON"', 'Buzzer mati dan HP menerima "Buzzer OFF"', 'Buzzer menyala tanpa balasan', 'Tidak terjadi apa-apa'], kenapa: 'Karakter 1 cocok dengan syarat pertama: buzzer diberi HIGH dan balasannya dikirim lewat Bluetooth.' },
      { sub: '3.2.6', tanya: 'Dengan program yang sama, HP mengirim karakter 3. Apa yang terjadi?', pilihan: ['Tidak terjadi apa-apa', 'Buzzer menyala 3 kali', 'Buzzer mati', 'Arduino mulai ulang'], kenapa: 'Tidak ada syarat untuk karakter 3, jadi keadaan buzzer tidak berubah.' },
    ],
  },
} satisfies Record<string, Bab>;
