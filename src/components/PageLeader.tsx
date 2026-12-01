import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useLocation } from "react-router";
import "../assets/sass/_pageleader.scss";

// Yüklənmə ekranı: qara fon, film dənəsi, kiçik halqa və 3-2-1.
// Səhifə dəyişəndə HƏMİŞƏ yox, yalnız səhifə həqiqətən yüklənirsə görünür
// (şəkillər gəlməyibsə və ya səhifə usePageLoading ilə "yüklənirəm" deyibsə).

// hazırda neçə səhifə "yüklənirəm" deyib
let pending = 0;

// Səhifə məlumat çəkirsə çağır: usePageLoading(loading);
// loading true olduğu müddətdə yüklənmə ekranı açıq qalır.
export function usePageLoading(loading: boolean) {
  useEffect(() => {
    if (!loading) return;
    pending += 1;
    return () => {
      pending -= 1;
    };
  }, [loading]);
}

// ekranda görünən bütün şəkillər gəlibmi (ekrandan aşağıdakı lazy şəkillər sayılmır)
const imagesReady = () =>
  Array.from(document.images).every((img) => img.complete || img.getBoundingClientRect().top > window.innerHeight);

const isReady = () => pending === 0 && imagesReady();

function Leader({ n, spin }: { n?: number; spin?: boolean }) {
  return (
    <div className="pl-leader">
      <div className="pl-ring">
        {/* key dəyişəndə animasiya yenidən başlayır */}
        <span className={`pl-sweep ${spin ? "spin" : ""}`} key={spin ? "spin" : `s${n}`} />
      </div>
      <div className="pl-cross" />
      {n !== undefined && (
        <span className="pl-num" key={`n${n}`}>
          {n}
        </span>
      )}
    </div>
  );
}

// İstənilən yerdə əl ilə istifadə üçün:
//   {loading ? <LeaderLoader inline label="Loading" /> : <Products />}
//   <Suspense fallback={<LeaderLoader />}>...</Suspense>
export function LeaderLoader({ inline = false, label }: { inline?: boolean; label?: string }) {
  return (
    <div className={`pl-loader ${inline ? "inline" : "film"}`} role="status" aria-live="polite">
      {!inline && (
        <>
          <i className="pl-scratch" />
          <i className="pl-flick" />
        </>
      )}
      <Leader spin />
      {label && <span className="pl-label">{label}</span>}
    </div>
  );
}

const GRACE = 150;     // bu müddətdə səhifə hazır olursa heç nə göstərmə
const MIN_SHOW = 900;  // göstərilibsə, qısa çaxmanın qarşısını almaq üçün ən azı bu qədər qal
const MAX_WAIT = 8000; // nə olursa olsun bundan çox gözləmə

// <BrowserRouter>-in içində, <Routes>-dan əvvəl qoyulur.
// step: hər rəqəmin müddəti (ms)
export default function RouteTransition({ step = 600 }: { step?: number }) {
  const { pathname } = useLocation();
  const prev = useRef(pathname);
  const [n, setN] = useState(0); // 0 = gizli
  const [out, setOut] = useState(false);
  const [label, setLabel] = useState(false);

  useLayoutEffect(() => {
    if (prev.current === pathname) return;
    prev.current = pathname;

    window.scrollTo(0, 0); // yeni səhifə yuxarıdan başlasın

    let cancelled = false;
    const ids: number[] = [];
    const sleep = (ms: number) => new Promise<void>((r) => ids.push(window.setTimeout(r, ms)));

    setOut(false);
    setLabel(false);
    setN(0);

    (async () => {
      await sleep(GRACE);
      if (cancelled || isReady()) return; // hazırdırsa heç nə göstərmirik

      const t0 = performance.now();
      let k = 3;
      setN(k);
      for (;;) {
        await sleep(step);
        if (cancelled) return;
        const elapsed = performance.now() - t0;
        if ((isReady() && elapsed >= MIN_SHOW) || elapsed > MAX_WAIT) break;
        if (k > 1) {
          k -= 1;
          setN(k);
        } else {
          setLabel(true); // 1-də qalıb "Loading" yazır, hazır olana qədər gözləyir
        }
      }

      setOut(true);
      await sleep(450);
      if (cancelled) return;
      setN(0);
      setLabel(false);
    })();

    // yol yenə dəyişsə köhnə axını dayandır
    return () => {
      cancelled = true;
      ids.forEach((id) => window.clearTimeout(id));
    };
  }, [pathname, step]);

  if (n === 0) return null;

  return (
    <div className={`pl-overlay film ${out ? "out" : ""}`} style={{ "--pl-step": `${step}ms` } as CSSProperties}>
      <i className="pl-scratch" />
      <i className="pl-flick" />
      <Leader n={n} />
      {label && <span className="pl-label">Loading</span>}
    </div>
  );
}