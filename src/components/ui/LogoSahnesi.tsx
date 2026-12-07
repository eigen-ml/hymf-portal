'use client';

// Grup logosu çevresinde atom yörüngesi görünümü. Yalnız DonenLogo'dan, dinamik import ile yüklenir.
// Logo düzlemi 48 sn'de bir tur döner (hafif eğimli); üç ince yörünge logoyu sarar, her yörüngede bir
// elektron dolaşır. Sekme gizliyken ya da sahne ekran dışındayken çizim durur.
import { useEffect, useRef } from 'react';
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';

const TUR_SN = 48; // logonun tam tur süresi
const YORUNGE_YARICAP = 1.55; // logo yarıçapı 1
const YORUNGE_SAYISI = 3;
const NOKTA = 160;
/** Çizim alanı logonun bu kadar katı: yörüngeler logonun dışına taşar. */
export const SAHNE_KATI = 1.9;

export function LogoSahnesi({ onHazir }: { onHazir: () => void }) {
  const kap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const kapEl = kap.current;
    if (!kapEl) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    kapEl.appendChild(renderer.domElement);

    const sahne = new Scene();
    // Görünen yükseklik = logonun SAHNE_KATI katı (logo genişliği 2 birim).
    const fov = 30;
    const kamera = new PerspectiveCamera(fov, 1, 0.1, 50);
    kamera.position.z = SAHNE_KATI / Math.tan((fov * Math.PI) / 360);

    // Yörünge rengi sayfadaki yazı rengi: açık ve koyu temada okunur.
    const yazi = new Color(getComputedStyle(kapEl).color);

    const dunya = new Group();
    dunya.rotation.x = -0.28; // hafif eğim
    sahne.add(dunya);

    const dokuYukleyici = new TextureLoader();
    const doku = dokuYukleyici.load('/hymf-logo.png', () => onHazir());
    doku.colorSpace = SRGBColorSpace;
    doku.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const logoGeo = new PlaneGeometry(2, 2);
    const logoMat = new MeshBasicMaterial({ map: doku, transparent: true, side: DoubleSide });
    const logo = new Mesh(logoGeo, logoMat);
    dunya.add(logo);

    const yorungeler = new Group();
    dunya.add(yorungeler);

    const cizgiMat = new LineBasicMaterial({ color: yazi, transparent: true, opacity: 0.55 });
    const elektronGeo = new SphereGeometry(0.04, 12, 8);
    const elektronMat = new MeshBasicMaterial({ color: yazi, transparent: true, opacity: 0.9 });
    const geometriler: BufferGeometry[] = [];
    const elektronlar: { nokta: Mesh; yorunge: Group; hiz: number; faz: number }[] = [];

    for (let i = 0; i < YORUNGE_SAYISI; i++) {
      const noktalar: Vector3[] = [];
      for (let j = 0; j <= NOKTA; j++) {
        const a = (j / NOKTA) * Math.PI * 2;
        noktalar.push(new Vector3(Math.cos(a) * YORUNGE_YARICAP, Math.sin(a) * YORUNGE_YARICAP, 0));
      }
      const geo = new BufferGeometry().setFromPoints(noktalar);
      geometriler.push(geo);
      // Her yörünge ayrı düzlemde: önce 70° yatır, sonra z çevresinde 60° aralıkla döndür.
      const yorunge = new Group();
      yorunge.rotation.z = (i * Math.PI) / YORUNGE_SAYISI;
      const egim = new Group();
      egim.rotation.x = (70 * Math.PI) / 180;
      egim.add(new Line(geo, cizgiMat));
      const nokta = new Mesh(elektronGeo, elektronMat);
      egim.add(nokta);
      yorunge.add(egim);
      yorungeler.add(yorunge);
      elektronlar.push({ nokta, yorunge: egim, hiz: 0.45 + i * 0.12, faz: (i * Math.PI * 2) / 3 });
    }

    const boyutla = () => {
      const kenar = Math.max(1, Math.round(kapEl.clientWidth));
      renderer.setSize(kenar, kenar, false);
      kamera.aspect = 1;
      kamera.updateProjectionMatrix();
    };
    boyutla();
    const ro = new ResizeObserver(boyutla);
    ro.observe(kapEl);

    let kare = 0;
    let onceki = performance.now();
    let gecen = 0; // yalnız çizilen süre; gizli kalınca ilerlemez
    let gorunur = true;

    const ciz = (simdi: number) => {
      const dt = Math.min((simdi - onceki) / 1000, 0.1);
      onceki = simdi;
      gecen += dt;
      logo.rotation.z = (gecen / TUR_SN) * Math.PI * 2;
      dunya.rotation.y = 0.12 * Math.sin(gecen * 0.13);
      yorungeler.rotation.y = (gecen / 90) * Math.PI * 2;
      for (const e of elektronlar) {
        const a = e.faz + gecen * e.hiz;
        e.nokta.position.set(Math.cos(a) * YORUNGE_YARICAP, Math.sin(a) * YORUNGE_YARICAP, 0);
      }
      renderer.render(sahne, kamera);
      kare = requestAnimationFrame(ciz);
    };

    const baslat = () => {
      if (kare || document.hidden || !gorunur) return;
      onceki = performance.now();
      kare = requestAnimationFrame(ciz);
    };
    const durdur = () => {
      if (kare) cancelAnimationFrame(kare);
      kare = 0;
    };
    const gorunurlukDegisti = () => (document.hidden ? durdur() : baslat());
    document.addEventListener('visibilitychange', gorunurlukDegisti);
    const io = new IntersectionObserver(([g]) => {
      gorunur = g.isIntersecting;
      if (gorunur) baslat();
      else durdur();
    });
    io.observe(kapEl);
    baslat();

    return () => {
      durdur();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', gorunurlukDegisti);
      logoGeo.dispose();
      logoMat.dispose();
      doku.dispose();
      cizgiMat.dispose();
      elektronGeo.dispose();
      elektronMat.dispose();
      geometriler.forEach((g) => g.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [onHazir]);

  return <div ref={kap} className="size-full text-ink" />;
}

export default LogoSahnesi;
