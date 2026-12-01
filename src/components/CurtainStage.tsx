import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "../assets/sass/_curtain.scss";

// Giriş ekranı. Prop lazım deyil, <CurtainStage /> yazmaq kifayətdir.
// Bitəndə özü özünü silir. Test üçün: localhost:5173/?intro (həmişə göstərir).
//
// İki rejim var:
//   1) default: pərdəni kod özü çəkir
//   2) real video: <CurtainStage curtainVideoSrc="/curtain.mp4" />

type Phase = "idle" | "opening" | "video" | "fading";

interface CurtainStageProps {
  onReveal?: () => void;        // pərdə açılmağa başlayanda
  onFinish?: () => void;        // intro bitəndə
  videoSrc?: string;            // pərdənin arxasında oynayan video (ixtiyari)
  textureSrc?: string;          // real pərdə şəkli, məs. "/curtain.jpg" (ixtiyari)
  curtainVideoSrc?: string;     // pərdənin özü video olsun, məs. "/curtain.mp4"
  curtainVideoCut?: number;     // saniyə: video bu vaxtda kəsilsin (pərdə artıq açılıb)
  once?: boolean;               // true: eyni tabda yalnız bir dəfə göstər
}

const SEEN_KEY = "amelie-intro-seen";
const OPEN_TOTAL = 3300; // klikdən pərdənin tam açılmasına qədər (ms), CSS-dəki müddətlə uyğun

// Ürək formalı işığın konturu. Mərkəz (0,0), eni təxminən 100 vahid.
const HEART =
  "M0 40 C -45 10, -50 -25, -30 -38 C -15 -48, -2 -40, 0 -26 C 2 -40, 15 -48, 30 -38 C 50 -25, 45 10, 0 40 Z";

// İşığın ölçüsü (ekranın kiçik tərəfinə nisbətən). Böyütmək üçün artır.
const HEART_SIZE = 0.0105;

// Pərdənin rəngi [r, g, b]. Çox tünd, qaraya yaxın bordo.
// Bir az açıq istəsən: albedo [110, 24, 36]. Daha tünd: albedo [60, 12, 20].
const VELVET = {
  albedo: [88, 18, 28],
  sheen: [120, 64, 68],
  lift: [8, 2, 4],
};

// Məxmər toxuması. Şəkil faylı yoxdur, canvas-da piksel-piksel hesablanır.
// Fikir: qırışların hündürlük xəritəsini çıxarıb işığı onun əyimindən hesablayırıq.
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function velvetPixels(seed: number, w: number, h: number): Uint8ClampedArray {
  const rnd = mulberry32(seed);
  const hash = (n: number) => {
    const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  // qırışların eni bərabər deyil: hər sütunun hansı qırışa düşdüyünü hesablayırıq
  const PLEAT_W = w / 9;
  const phase = new Float32Array(w + 2);
  let acc = rnd() * 4;
  const ph1 = rnd() * 6.28, ph2 = rnd() * 6.28;
  for (let x = 0; x < w + 2; x++) {
    const wob = 1 + 0.38 * Math.sin(x * 0.011 + ph1) + 0.24 * Math.sin(x * 0.029 + ph2);
    acc += wob / PLEAT_W;
    phase[x] = acc;
  }

  // hündürlük xəritəsi: dərələr 0, təpələr yuxarıda
  const HM = new Float32Array(w * h);
  const w1 = rnd() * 6.28, w2 = rnd() * 6.28;
  for (let y = 0; y < h; y++) {
    const yy = y / h;
    const warp = 0.05 * Math.sin(yy * 4.1 + w1) + 0.028 * Math.sin(yy * 9.3 + w2);
    for (let x = 0; x < w; x++) {
      const xs = x + (x - w / 2) * 0.05 * yy + (warp + 0.012 * Math.sin(x * 0.01 + yy * 4)) * PLEAT_W;
      const xi = Math.min(w - 0.001, Math.max(0, xs));
      const i = xi | 0, f = xi - i;
      const p = phase[i] * (1 - f) + phase[i + 1] * f;
      const k = Math.floor(p);
      const t = p - k;
      const amp = 0.65 + 0.6 * hash(k);
      const prof = Math.pow(Math.abs(Math.sin(Math.PI * t)), 0.68);
      const micro = 0.06 * Math.sin(p * Math.PI * 6 + yy * 9);
      HM[y * w + x] = prof * amp + micro;
    }
  }

  // rəngin yerlərdə bir az fərqli olması (köhnə, bərabər solmayan qumaş)
  const GX = 10, GY = 8;
  const grid = Float32Array.from({ length: (GX + 1) * (GY + 1) }, () => rnd());
  const mottle = (x: number, y: number) => {
    const gx = (x / w) * GX, gy = (y / h) * GY;
    const i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j;
    const a = grid[j * (GX + 1) + i], b = grid[j * (GX + 1) + i + 1];
    const c = grid[(j + 1) * (GX + 1) + i], d = grid[(j + 1) * (GX + 1) + i + 1];
    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy;
  };

  // işıqlandırma: normal vektorundan diffuz işıq + kənarlarda çox zəif parıltı
  const out = new Uint8ClampedArray(w * h * 4);
  const fiber = Float32Array.from({ length: w }, () => (rnd() - 0.5) * 0.06);
  const Ln = Math.hypot(-0.55, -0.35, 0.76);
  const L = [-0.55 / Ln, -0.35 / Ln, 0.76 / Ln];
  const { albedo, sheen: sheenC, lift } = VELVET;
  const K = 13;
  for (let y = 0; y < h; y++) {
    const ym = y > 0 ? y - 1 : y, yp = y < h - 1 ? y + 1 : y;
    for (let x = 0; x < w; x++) {
      const xm = x > 0 ? x - 1 : x, xp = x < w - 1 ? x + 1 : x;
      const dx = ((HM[y * w + xp] - HM[y * w + xm]) / (xp - xm || 1)) * K;
      const dy = ((HM[yp * w + x] - HM[ym * w + x]) / (yp - ym || 1)) * K;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const nx = -dx * inv, ny = -dy * inv, nz = inv;
      const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      const hc = HM[y * w + x];
      const ao = 0.34 + 0.66 * Math.pow(Math.min(1, Math.max(0, hc / 1.1)), 0.9);
      const rim = Math.pow(1 - nz, 2.2);
      let lit = (0.22 + 0.9 * diff) * ao;
      lit *= 0.88 + 0.22 * mottle(x, y) + fiber[x] + (rnd() - 0.5) * 0.16;
      const sh = 0.3 * rim * (0.4 + 0.6 * ao);
      const o = (y * w + x) * 4;
      out[o] = lift[0] + albedo[0] * lit + sheenC[0] * sh;
      out[o + 1] = lift[1] + albedo[1] * lit + sheenC[1] * sh;
      out[o + 2] = lift[2] + albedo[2] * lit + sheenC[2] * sh;
      out[o + 3] = 255;
    }
  }
  return out;
}

// Bir yırtıq: ucları sivri, ortası enli, kənarları dişli. İçi qaradır.
function drawTear(
  ctx: CanvasRenderingContext2D,
  rnd: () => number,
  x: number,
  y: number,
  len: number,
  maxW: number
) {
  const n = 18;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  let cx = x;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    cx += (rnd() - 0.5) * 5; // yırtıq düz getmir, azca əyilir
    const wv = maxW * Math.pow(Math.sin(Math.PI * t), 0.75);
    left.push([cx - wv * (0.3 + rnd() * 0.35), y + len * t]);
    right.push([cx + wv * (0.3 + rnd() * 0.35), y + len * t]);
  }
  const path = new Path2D();
  path.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < left.length; i++) path.lineTo(left[i][0], left[i][1]);
  for (let i = right.length - 1; i >= 0; i--) path.lineTo(right[i][0], right[i][1]);
  path.closePath();

  // ətrafa yumşaq kölgə + qara dəlik
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.75)";
  ctx.shadowBlur = 9;
  ctx.fillStyle = "#050001";
  ctx.fill(path);
  ctx.restore();

  // qırıq saplar: kənarda solğun nazik xətlər
  ctx.save();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(150,80,86,0.4)";
  ctx.stroke(path);
  ctx.strokeStyle = "rgba(0,0,0,0.5)";
  for (let i = 1; i < n - 1; i += 2) {
    const side = rnd() > 0.5 ? left : right;
    const [px, py] = side[i];
    const dir = side === left ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + dir * (2 + rnd() * 5), py + (rnd() - 0.5) * 4);
    ctx.stroke();
  }
  ctx.restore();
}

// Piksel massivini JPEG-ə çevirir ki, CSS-də url() kimi işlənsin. Üstünə yırtıqlar çəkilir.
function makeVelvet(seed: number, w = 640, h = 512): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return resolve("");
    const img = ctx.createImageData(w, h);
    img.data.set(velvetPixels(seed, w, h));
    ctx.putImageData(img, 0, 0);

    // yırtıqlar (hər yarıda yerləri fərqli olur)
    const r = mulberry32(seed * 7 + 13);
    drawTear(ctx, r, w * (0.2 + r() * 0.15), h * (0.36 + r() * 0.1), 120 + r() * 60, 9 + r() * 4); // ortada
    drawTear(ctx, r, w * (0.58 + r() * 0.2), h * (0.5 + r() * 0.1), 80 + r() * 50, 6 + r() * 3);   // ortada, kiçik
    drawTear(ctx, r, w * (0.4 + r() * 0.3), h * 0.74, h * 0.26, 11 + r() * 4);                       // aşağıdan (kənar)

    canvas.toBlob(
      (b) => resolve(b ? URL.createObjectURL(b) : canvas.toDataURL("image/jpeg", 0.9)),
      "image/jpeg",
      0.92
    );
  });
}

export default function CurtainStage({
  onReveal,
  onFinish,
  videoSrc,
  textureSrc,
  curtainVideoSrc,
  curtainVideoCut,
  once = true,
}: CurtainStageProps) {
  // bu tabda intro artıq göstərilibsə heç nə çəkmə
  const [skip] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.location.search.includes("intro")) return false;
    return once && sessionStorage.getItem(SEEN_KEY) === "1";
  });

  const [done, setDone] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [withVideo, setWithVideo] = useState(false);
  const [cvBad, setCvBad] = useState(false); // pərdə videosu yüklənmədisə kodla çəkilənə qayıdırıq
  const [tex, setTex] = useState<{ l: string; r: string; photo: boolean } | null>(null);

  // callback və taymerlərdə köhnə state görünməsin deyə ref istifadə edirik
  const phaseRef = useRef<Phase>("idle");
  const timers = useRef<number[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cvRef = useRef<HTMLVideoElement>(null);
  const holeRef = useRef<SVGGElement>(null);      // qaranlıqdakı ürək formalı "dəlik"
  const glowRef = useRef<SVGGElement>(null);      // ürəyin içindəki isti parıltı
  const holeBlurRef = useRef<SVGFEGaussianBlurElement>(null);
  const glowBlurRef = useRef<SVGFEGaussianBlurElement>(null);
  const videoBad = useRef(false);
  const usingVideo = useRef(false);
  const finishRef = useRef(onFinish);
  const revealRef = useRef(onReveal);
  finishRef.current = onFinish;
  revealRef.current = onReveal;

  const curtainVid = !!curtainVideoSrc && !cvBad;

  const go = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  // intro bitdi: işarəni yaz, özünü sil
  const finish = useCallback(() => {
    if (once) sessionStorage.setItem(SEEN_KEY, "1");
    setDone(true);
    finishRef.current?.();
  }, [once]);

  // video bitdi və ya Skip basıldı: stage solur, altdakı sayt görünür
  const endVideo = useCallback(() => {
    if (phaseRef.current === "fading") return;
    go("fading");
    revealRef.current?.();
    later(finish, 1000);
  }, [go, later, finish]);

  // klik: hər şey dərhal başlayır
  const start = useCallback(() => {
    if (phaseRef.current !== "idle") return;
    go("opening");

    // real pərdə videosu rejimi
    if (curtainVid) {
      const v = cvRef.current;
      if (v) {
        v.currentTime = 0;
        v.play().catch(() => {
          v.muted = true; // səs bloklanarsa səssiz cəhd et
          v.play().catch(endVideo);
        });
      }
      return; // bitəndə onEnded → endVideo
    }

    usingVideo.current = !!videoSrc && !videoBad.current;
    setWithVideo(usingVideo.current);
    setOpen(true);

    // arxada video yoxdursa fon şəffaflaşır, pərdə çəkilən yerdən sayt görünür
    if (!usingVideo.current) {
      setRevealed(true);
      revealRef.current?.();
    }

    later(() => {
      if (usingVideo.current) {
        go("video");
      } else {
        // pərdə tam açıldı: stage yumşaq solsun, sonra sil
        go("fading");
        later(finish, 1000);
      }
    }, OPEN_TOTAL);
  }, [curtainVid, videoSrc, go, later, finish, endVideo]);

  // intro görülübsə dərhal bitir
  useEffect(() => {
    if (skip) {
      revealRef.current?.();
      finishRef.current?.();
    }
  }, [skip]);

  // intro açıq olanda scroll olmasın, bitəndə mütləq geri açılsın
  useEffect(() => {
    if (skip || done) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [skip, done]);

  // komponent silinəndə taymerləri dayandır
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // toxuma: ya verilmiş real şəkil, ya da kodla yaradılan məxmər
  useEffect(() => {
    if (skip || curtainVid) return;
    if (textureSrc) {
      setTex({ l: textureSrc, r: textureSrc, photo: true });
      return;
    }
    let alive = true;
    const urls: string[] = [];
    const t = window.setTimeout(async () => {
      const l = await makeVelvet(7);
      await new Promise((r) => setTimeout(r, 0)); // əsas thread-ə nəfəs ver
      const r = await makeVelvet(23);
      urls.push(l, r);
      if (alive) setTex({ l, r, photo: false });
    }, 30);
    return () => {
      alive = false;
      window.clearTimeout(t);
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [skip, textureSrc, curtainVid]);

  // pərdə açılanda arxadakı video başlasın
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !usingVideo.current || !open) return;
    v.currentTime = 0;
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(endVideo);
    });
  }, [open, endVideo]);

  // ürək formalı işıq kursoru izləyir (yalnız gözləmə ekranında)
  useEffect(() => {
    if (skip || curtainVid || phase !== "idle") return;
    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight * 0.48;
    let cx = tx;
    let cy = ty;

    const apply = () => {
      const vmin = Math.min(window.innerWidth, window.innerHeight);
      const s = vmin * HEART_SIZE;
      holeRef.current?.setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${s.toFixed(3)})`);
      glowRef.current?.setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${(s * 0.82).toFixed(3)})`);
      holeBlurRef.current?.setAttribute("stdDeviation", (vmin * 0.07).toFixed(1));
      glowBlurRef.current?.setAttribute("stdDeviation", (vmin * 0.05).toFixed(1));
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const tick = () => {
      cx += (tx - cx) * 0.1; // yumşaq gecikmə
      cy += (ty - cy) * 0.1;
      apply();
      raf = requestAnimationFrame(tick);
    };

    apply();
    window.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [skip, curtainVid, phase]);

  // işıqda uçan az sayda toz zərrəciyi
  const dust = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
          return x - Math.floor(x);
        };
        return {
          "--x": `${(r(1) * 100).toFixed(1)}%`,
          "--y": `${(20 + r(2) * 70).toFixed(1)}%`,
          "--s": `${(1 + r(3) * 1.4).toFixed(1)}px`,
          "--d": `${(14 + r(4) * 12).toFixed(1)}s`,
          "--dl": `${(-r(5) * 20).toFixed(1)}s`,
          "--o": (0.1 + r(6) * 0.2).toFixed(2),
          "--dx": `${((r(7) - 0.5) * 50).toFixed(0)}px`,
        } as CSSProperties;
      }),
    []
  );

  // bütün hook-lar bitdi, indi erkən çıxmaq olar
  if (skip || done) return null;

  const idle = phase === "idle";

  // şəkil verilibsə sol yarı şəklin sol tərəfini, sağ yarı sağ tərəfini göstərir
  const texStyle = (side: "left" | "right"): CSSProperties => {
    if (!tex) return { "--tex": "none" } as CSSProperties;
    return {
      "--tex": `url("${side === "left" ? tex.l : tex.r}")`,
      "--tex-size": tex.photo ? "200% 100%" : "100% 100%",
      "--tex-pos": tex.photo ? (side === "left" ? "0% 0" : "100% 0") : "0 0",
    } as CSSProperties;
  };

  return (
    <div
      className={`ci-stage ${idle ? "idle" : ""} ${revealed ? "revealed" : ""} ${curtainVid ? "vid" : ""} ${
        phase === "fading" ? "fade" : ""
      }`}
      onClick={idle ? start : undefined}
      onKeyDown={(e) => {
        if (idle && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          start();
        }
      }}
      role={idle ? "button" : undefined}
      tabIndex={idle ? 0 : -1}
      aria-label={idle ? "Enter Amélie Cinema" : undefined}
    >
      {/* pərdənin arxasında oynayan video */}
      {videoSrc && !curtainVid && (
        <div className={`ci-video-wrap ${withVideo && open ? "show" : ""}`}>
          <video
            ref={videoRef}
            className="ci-video"
            src={videoSrc}
            playsInline
            preload="auto"
            onEnded={endVideo}
            onError={() => {
              // fayl tapılmasa intro dayanmasın, videosuz davam etsin
              videoBad.current = true;
              if (usingVideo.current) endVideo();
            }}
          />
        </div>
      )}

      {curtainVid ? (
        // pərdənin özü real videodur. #t=0.1 ilk kadrın görünməsi üçündür
        <video
          ref={cvRef}
          className="ci-cv"
          src={`${curtainVideoSrc}#t=0.1`}
          playsInline
          preload="auto"
          onEnded={endVideo}
          onTimeUpdate={(e) => {
            if (curtainVideoCut && e.currentTarget.currentTime >= curtainVideoCut) endVideo();
          }}
          onError={() => setCvBad(true)}
        />
      ) : (
        // kodla çəkilən pərdə: hər yarı bir parça qumaşdır, açılanda scale + translate ilə çəkilir.
        // Dənə (ci-cgrain) pərdənin içindədir, ona görə pərdə ilə birlikdə yığılıb gedir.
        (["left", "right"] as const).map((side) => (
          <div key={side} className={`ci-half ${side} ${open ? "open" : ""}`}>
            <div className="ci-cloth">
              <div className={`ci-tex ${tex ? "ready" : ""}`} style={texStyle(side)} />
              <div className="ci-cgrain" />
            </div>
          </div>
        ))
      )}

      {/* qaranlıq qat: ürək formalı yumşaq kənarlı dəlik açılıb, dəlik kursoru izləyir */}
      <svg className={`ci-pool ${idle ? "" : "off"}`} width="100%" height="100%" aria-hidden="true">
        <defs>
          <filter id="ci-blur-a" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur ref={holeBlurRef} stdDeviation="50" />
          </filter>
          <filter id="ci-blur-b" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur ref={glowBlurRef} stdDeviation="40" />
          </filter>
          <mask id="ci-hole" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="white" />
            <g filter="url(#ci-blur-a)">
              <g ref={holeRef}>
                <path d={HEART} fill="black" />
              </g>
            </g>
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="#030001" opacity="0.9" mask="url(#ci-hole)" />
        {/* ürəyin içində isti bordo parıltı, yazı qaranlıqda itməsin deyə */}
        <g filter="url(#ci-blur-b)" opacity="0.42">
          <g ref={glowRef}>
            <path d={HEART} fill="#c8404f" />
          </g>
        </g>
      </svg>

      <div className={`ci-dust ${idle ? "" : "off"}`}>
        {dust.map((s, i) => (
          <span key={i} className="ci-mote" style={s} />
        ))}
      </div>

      <div className={`ci-title ${idle ? "" : "off"}`}>
        <div className="ci-title-inner">
          <span className="ci-kicker">Welcome to</span>
          <div className="ci-name">Amélie</div>
          <span className="ci-sub">
            <i aria-hidden="true">✦</i>
            cinema
            <i aria-hidden="true">✦</i>
          </span>
        </div>
      </div>

      {/* ümumi dənə yalnız giriş ekranında görünür, kliklə dərhal solur */}
      <div className={`ci-grain ${idle ? "" : "off"}`} />

      {(phase === "video" || (curtainVid && phase === "opening")) && (
        <button
          className="ci-skip"
          onClick={(e) => {
            e.stopPropagation();
            endVideo();
          }}
        >
          Skip
        </button>
      )}
    </div>
  );
}