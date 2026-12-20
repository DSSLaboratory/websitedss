/** Panggung 3D simulator: kamera, cahaya, sentuhan, dan gerak komponen mengikuti Papan. */
import {
  Box3, BoxGeometry, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshLambertMaterial, OrthographicCamera,
  PCFSoftShadowMap, PlaneGeometry, PointLight, Raycaster, Scene, ShadowMaterial, SphereGeometry, Spherical, TorusGeometry, Vector2, Vector3, WebGLRenderer, type Object3D,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buatModel, type Model } from './model';
import { sambungan, type Rangkaian } from './rangkaian';
import { Papan } from './sketsa';

const RAD = Math.PI / 180;
// Area kosong di belakang breadboard, tempat benda dan orang bergerak di depan sensor.
const BELAKANG = -26.4;
const JAUH = 11;
const ARAH = { azimut: 16 * RAD, polar: 43 * RAD };

interface Opsi {
  tenang: boolean;
  /** Dipanggil tiap papan maju, untuk memperbarui keluaran di halaman. */
  berubah: (p: Papan) => void;
  /** Pengunjung mengetuk komponen atau kabel. */
  sentuh: (kena: { bagian?: string; kabel?: { dari: string; ke: string } }) => void;
  tekan: (ditekan: boolean) => void;
}

export function pasang(wadah: HTMLElement, opsi: Opsi) {
  const gl = new WebGLRenderer({ antialias: true, alpha: true });
  gl.setPixelRatio(Math.min(devicePixelRatio, 2));
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = PCFSoftShadowMap;
  wadah.append(gl.domElement);

  const dunia = new Scene();
  const langit = new HemisphereLight('#ffffff', '#c9c4b8', 2);
  const lampu = new DirectionalLight('#ffffff', 2);
  lampu.position.set(-22, 46, 22);
  lampu.castShadow = true;
  lampu.shadow.mapSize.set(2048, 2048);
  Object.assign(lampu.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, far: 130 });
  lampu.shadow.bias = -0.0008;
  lampu.shadow.normalBias = 0.05;
  lampu.target.position.set(13, 0, -8);
  const sinarLed = new PointLight('#ffffff', 0, 26, 1.4);
  const lantai = new Mesh(new PlaneGeometry(200, 200), new ShadowMaterial({ opacity: 0.16 }));
  lantai.rotation.x = -Math.PI / 2;
  lantai.receiveShadow = true;
  dunia.add(langit, lampu, lampu.target, sinarLed, lantai);

  const kamera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  // Roda tetikus tetap menggulir halaman; perbesar lewat tombol, cubitan, atau Ctrl + roda.
  wadah.addEventListener('wheel', (e) => !e.ctrlKey && e.stopPropagation(), { capture: true });
  const kendali = new OrbitControls(kamera, gl.domElement);
  kendali.enableDamping = false;
  kendali.rotateSpeed = 0.6;
  kendali.minPolarAngle = 0.02;
  kendali.maxPolarAngle = 80 * RAD;
  kendali.minZoom = 0.6;
  kendali.maxZoom = 6;
  gl.domElement.style.touchAction = 'pan-y'; // usap tegak menggulir halaman, usap mendatar memutar model
  kendali.addEventListener('change', () => (perlu = true));

  let model: Model | null = null;
  let papan = new Papan('led', {});
  let pinLed = -1;
  let tambahan: { sasaran?: Object3D; orang?: Object3D; riak: Mesh[] } = { riak: [] };
  let perlu = true;
  let terlihat = true;
  let jam = 0; // detik simulasi, untuk riak dan langkah orang
  let mulaiLewat = -1;

  const buang = (o: Object3D) =>
    o.traverse((x) => {
      const m = x as Mesh;
      m.geometry?.dispose();
      [m.material].flat().forEach((b) => {
        (b as MeshLambertMaterial)?.map?.dispose();
        b?.dispose();
      });
    });

  /** Letakkan kamera supaya seluruh rangkaian pas di kanvas. */
  function bingkai(azimut?: number, polar = ARAH.polar) {
    if (!model) return;
    // Sensor jarak dan PIR menghadap belakang, jadi dilihat lebih dari samping.
    azimut ??= model.hidup.sonar || model.hidup.pir ? 34 * RAD : ARAH.azimut;
    // Ukur tiap komponen dari sudut pandang kamera, supaya bingkainya pas dan tidak menyisakan ruang kosong.
    kamera.position.setFromSpherical(new Spherical(150, polar, azimut)).add(new Vector3(13, 0, -8));
    kamera.zoom = 1;
    kamera.lookAt(13, 0, -8);
    kamera.updateMatrixWorld(true);
    model.grup.updateMatrixWorld(true);
    const tampak = new Box3();
    const ukur = (k: Box3) => {
      for (const x of [k.min.x, k.max.x]) for (const y of [k.min.y, k.max.y]) for (const z of [k.min.z, k.max.z]) tampak.expandByPoint(new Vector3(x, y, z).applyMatrix4(kamera.matrixWorldInverse));
    };
    model.grup.traverse((o) => (o as Mesh).isMesh && ukur(new Box3().setFromObject(o)));
    const { sonar, pir } = model.hidup;
    if (sonar) ukur(new Box3(new Vector3(sonar.x - 4.5, 0, BELAKANG - JAUH - 4), new Vector3(sonar.x + 4.5, 10, BELAKANG)));
    if (pir) ukur(new Box3(new Vector3(0, 0, BELAKANG - 7), new Vector3(28, 11, BELAKANG)));
    const pusat = tampak.getCenter(new Vector3()).applyMatrix4(kamera.matrixWorld);
    kendali.target.copy(pusat);
    kamera.position.setFromSpherical(new Spherical(150, polar, azimut)).add(pusat);
    const [w, h] = tampak.getSize(new Vector3()).divideScalar(2).toArray();
    const rasio = wadah.clientWidth / wadah.clientHeight;
    const s = Math.max(h, w / rasio) * 1.06;
    Object.assign(kamera, { left: -s * rasio, right: s * rasio, top: s, bottom: -s });
    kamera.updateProjectionMatrix();
    kendali.update();
    perlu = true;
  }
  const putar = (dAzimut: number) => {
    const s = new Spherical().setFromVector3(kamera.position.clone().sub(kendali.target));
    s.theta += dAzimut * RAD;
    kamera.position.setFromSpherical(s).add(kendali.target);
    kendali.update();
    perlu = true;
  };
  const perbesar = (kali: number) => {
    kamera.zoom = Math.min(6, Math.max(0.6, kamera.zoom * kali));
    kamera.updateProjectionMatrix();
    perlu = true;
  };

  const ukuran = () => {
    gl.setSize(wadah.clientWidth, wadah.clientHeight);
    bingkai();
  };
  new ResizeObserver(ukuran).observe(wadah);

  const polos = (warna: string) => new MeshLambertMaterial({ color: warna });
  const riak = (n: number, warna: string) =>
    Array.from({ length: n }, () => {
      const m = new Mesh(new TorusGeometry(2, 0.16, 8, 36), new MeshBasicMaterial({ color: warna, transparent: true }));
      m.visible = false;
      dunia.add(m);
      return m;
    });

  function muat(r: Rangkaian, p: Papan) {
    if (model) {
      dunia.remove(model.grup);
      buang(model.grup);
    }
    [tambahan.sasaran, tambahan.orang, ...tambahan.riak].forEach((o) => o && (dunia.remove(o), buang(o)));
    papan = p;
    model = buatModel(r);
    dunia.add(model.grup);
    // LED mengikuti pin yang benar-benar tersambung ke kaki panjangnya, bukan nomor yang ditulis tangan.
    const kaki = sambungan(r).find((s) => s.bagian === 'led' && s.kaki.includes('+'));
    pinLed = kaki ? Number(kaki.pin[0]?.slice(1)) : -1;

    tambahan = { riak: [] };
    const { sonar, pir, buzzer } = model.hidup;
    if (sonar) {
      const kardus = new Group();
      const k = new Mesh(new BoxGeometry(9, 10, 4), polos('#d99a5b'));
      const pita = new Mesh(new BoxGeometry(9.1, 10.05, 1), polos('#f0c48f'));
      [k, pita].forEach((m) => ((m.castShadow = m.receiveShadow = true), (m.position.y = 5)));
      kardus.add(k, pita);
      dunia.add((tambahan.sasaran = kardus));
      tambahan.riak = riak(3, '#ed5e02');
    }
    if (pir) {
      const orang = new Group();
      const bagian: [Mesh, number][] = [
        [new Mesh(new CylinderGeometry(0.9, 1.5, 4.6, 24), polos('#26252e')), 2.3],
        [new Mesh(new SphereGeometry(1.15, 24, 16), polos('#c98f6b')), 5.6],
        [new Mesh(new SphereGeometry(1.2, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), polos('#1e1d26')), 5.75],
      ];
      bagian.forEach(([m, y]) => ((m.castShadow = true), (m.position.y = y), orang.add(m)));
      const logo = new Mesh(new SphereGeometry(0.28, 12, 8), polos('#ed5e02'));
      logo.position.set(0.5, 3.4, 1.15);
      orang.add(logo);
      orang.scale.setScalar(1.7);
      orang.visible = false;
      dunia.add((tambahan.orang = orang));
    }
    if (buzzer) tambahan.riak = riak(3, '#ecb705');
    mulaiLewat = -1;
    bingkai();
    gambarUlang(0);
  }

  /** Orang lewat di depan PIR selama 3 detik. */
  const lewat = () => {
    mulaiLewat = jam;
    papan.masuk.gerak = 1;
  };

  const redup = new Color('#3a3947');
  const terang = new Color('#eef1ef');
  function gambarUlang(dt: number) {
    if (!model) return;
    const { hidup, kabel } = model;
    const { jalan, pin, masuk } = papan;

    if (hidup.led) {
      const nyala = jalan && pin[pinLed] === 1;
      hidup.led.lensa.emissive.set(nyala ? hidup.led.warna : '#000');
      sinarLed.color.set(hidup.led.warna);
      sinarLed.position.copy(hidup.led.posisi);
      sinarLed.intensity = nyala ? 90 : 0;
    } else sinarLed.intensity = 0;

    if (hidup.segmen) [...'abcdefg', 'dp'].forEach((s, i) => hidup.segmen![s].emissive.set(jalan && pin[6 + i] === 0 ? '#ff3b2f' : '#000'));
    if (hidup.tombol) hidup.tombol.position.y = 3.3 + (masuk.tekan ? 1.75 : 2.15);
    if (hidup.lcd) hidup.lcd(jalan ? papan.lcd : ['', '']);
    if (hidup.servo) {
      const tuju = (papan.sudut - 90) * RAD;
      const beda = tuju - hidup.servo.rotation.y;
      const maks = opsi.tenang ? 9 : 420 * RAD * dt;
      hidup.servo.rotation.y += Math.sign(beda) * Math.min(Math.abs(beda), jalan ? maks : 9);
    }
    if (hidup.stepper) {
      hidup.stepper.poros.rotation.y = (-papan.langkah / 2048) * Math.PI * 2;
      hidup.stepper.lampu.forEach((m) => m.emissive.set(papan.berputar ? '#c8382c' : '#000')); // fase berganti terlalu cepat untuk mata, jadi tampak menyala rata
    }
    const c = hidup.ldr ? masuk.cahaya / 100 : 1;
    langit.intensity = 0.5 + 1.5 * c;
    lampu.intensity = 0.1 + 1.9 * c;
    wadah.style.backgroundColor = `#${redup.clone().lerp(terang, c).getHexString()}`;

    if (tambahan.sasaran && hidup.sonar) {
      const z = BELAKANG - (masuk.jarak / 100) * JAUH;
      tambahan.sasaran.position.set(hidup.sonar.x, 0, z - 2);
      tambahan.riak.forEach((m, i) => {
        const t = (jam * 0.9 + i / 3) % 1;
        m.visible = jalan && !opsi.tenang;
        m.position.set(hidup.sonar!.x + (i % 2 ? 5 : -5) * (1 - t * 0.6), hidup.sonar!.y, hidup.sonar!.z + (z - hidup.sonar!.z) * t);
        (m.material as MeshBasicMaterial).opacity = 1 - t;
      });
    }
    if (hidup.buzzer)
      tambahan.riak.forEach((m, i) => {
        const t = (jam * 1.6 + i / 3) % 1;
        m.visible = papan.nada > 0;
        m.rotation.x = Math.PI / 2;
        m.position.copy(hidup.buzzer!).setY(hidup.buzzer!.y + 0.4 + (opsi.tenang ? i : t * 3));
        m.scale.setScalar(opsi.tenang ? 1 : 0.8 + t);
        (m.material as MeshBasicMaterial).opacity = opsi.tenang ? 1 : 1 - t;
      });
    if (tambahan.orang && mulaiLewat >= 0) {
      const t = (jam - mulaiLewat) / 3;
      const langkahnya = opsi.tenang ? 0.5 : t;
      tambahan.orang.visible = t < 1;
      tambahan.orang.position.set(-1 + 29 * langkahnya, opsi.tenang ? 0 : Math.abs(Math.sin(t * 24)) * 0.6, BELAKANG - 5);
      if (t >= 1) {
        mulaiLewat = -1;
        masuk.gerak = 0;
      }
    }
    // Kabel sinyal ikut terang saat pinnya HIGH.
    kabel.forEach(({ data, mat }) => data.dari.startsWith('D') && mat.emissive.copy(mat.color).multiplyScalar(jalan && pin[+data.dari.slice(1)] ? 0.45 : 0));
    perlu = true;
  }

  let lalu = performance.now();
  gl.setAnimationLoop(() => {
    const kini = performance.now();
    const dt = Math.min(100, kini - lalu);
    lalu = kini;
    if (!terlihat) return;
    if (papan.jalan) {
      jam += dt / 1000;
      papan.maju(dt);
      gambarUlang(dt / 1000);
      opsi.berubah(papan);
    }
    if (!perlu) return;
    perlu = false;
    gl.render(dunia, kamera);
  });
  new IntersectionObserver(([e]) => (terlihat = e.isIntersecting)).observe(wadah);

  // ---------- Ketuk komponen ----------
  const sinar = new Raycaster();
  const kena = (e: PointerEvent) => {
    const r = gl.domElement.getBoundingClientRect();
    sinar.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), kamera);
    for (let o: Object3D | null | undefined = model && sinar.intersectObject(model.grup, true)[0]?.object; o; o = o.parent) if (o.userData.bagian || o.userData.kabel) return o.userData as { bagian?: string; kabel?: { dari: string; ke: string } };
    return null;
  };
  let awal = { x: 0, y: 0 };
  let menekan = false;
  // Fase capture: menekan push button tidak boleh ikut memutar kamera.
  wadah.addEventListener(
    'pointerdown',
    (e) => {
      awal = { x: e.clientX, y: e.clientY };
      if (model?.hidup.tombol && kena(e)?.bagian === 'tombol') {
        menekan = true;
        kendali.enabled = false;
        opsi.tekan(true);
      }
    },
    { capture: true },
  );
  const lepas = (e: PointerEvent) => {
    if (menekan) {
      menekan = false;
      kendali.enabled = true;
      opsi.tekan(false);
    }
    if (e.type === 'pointerup' && e.target === gl.domElement && Math.hypot(e.clientX - awal.x, e.clientY - awal.y) < 6) {
      const k = kena(e);
      if (k) opsi.sentuh(k);
    }
  };
  addEventListener('pointerup', lepas);
  addEventListener('pointercancel', lepas);

  ukuran();
  return { muat, bingkai, putar, perbesar, lewat, segarkan: () => gambarUlang(0), dariAtas: () => bingkai(0, 0.02) };
}
