import { useEffect, useRef, useState, useCallback } from "react";
import "../assets/sass/_cinemamarquee.scss";

// ─── Types ────────────────────────────────────────────────────────────────────

type CardVariant = "now" | "coming";

interface Film {
  id: string;
  title: [string, string];
  badge: string;
  meta: string;
  poster: string;
  video: string | null;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const NOW_SHOWING: Film[] = [
  {
    id: "ns1",
    title: ["Oppen", "heimer"],
    badge: "In Theatres",
    meta: "Christopher Nolan · 3h 00m",
    poster: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=900&q=80",
    video: "https://www.w3schools.com/html/movie.mp4",
  },
  {
    id: "ns2",
    title: ["Dune: ", "Part Two"],
    badge: "In Theatres",
    meta: "Denis Villeneuve · 2h 46m",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=700&q=80",
    video: "https://www.w3schools.com/html/mov_bbb.mp4",
  },
];

const COMING_SOON: Film[] = [
  {
    id: "cs1",
    title: ["", "Sinners"],
    badge: "Coming May 2025",
    meta: "Ryan Coogler · 2h 17m",
    poster: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=700&q=80",
    video: "https://www.w3schools.com/html/mov_bbb.mp4",
  },
  {
    id: "cs2",
    title: ["Mission: ", "Impossible"],
    badge: "Coming May 2025",
    meta: "Christopher McQuarrie · 2h 49m",
    poster: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=700&q=80",
    video: "https://www.w3schools.com/html/movie.mp4",
  },
  {
    id: "cs3",
    title: ["Jurassic ", "World 4"],
    badge: "Coming July 2025",
    meta: "Gareth Edwards · TBA",
    poster: "https://images.unsplash.com/photo-1519607237214-bdb6a3060f0c?w=700&q=80",
    video: "https://www.w3schools.com/html/mov_bbb.mp4",
  },
  {
    id: "cs4",
    title: ["", "Superman"],
    badge: "Coming July 2025",
    meta: "James Gunn · 2h 10m",
    poster: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=700&q=80",
    video: "https://www.w3schools.com/html/movie.mp4",
  },
];

// ─── Bulb Drawer ──────────────────────────────────────────────────────────────

function drawBulbs(svgEl: SVGSVGElement | null, frameEl: HTMLDivElement | null): void {
  if (!svgEl || !frameEl) return;

  const W = frameEl.offsetWidth;
  const H = frameEl.offsetHeight;
  if (!W || !H) return;

  const NS = "http://www.w3.org/2000/svg";
  svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svgEl.setAttribute("width", String(W));
  svgEl.setAttribute("height", String(H));
  svgEl.innerHTML = "";

  const uid = svgEl.id;
  const defs = document.createElementNS(NS, "defs");

  // Bulb radial gradient
  const rg = document.createElementNS(NS, "radialGradient");
  rg.setAttribute("id", `bg${uid}`);
  rg.setAttribute("cx", "35%");
  rg.setAttribute("cy", "28%");
  rg.setAttribute("r", "65%");
  const gradStops: [string, string][] = [
    ["0%", "#fffce8"],
    ["30%", "#ffe066"],
    ["65%", "#e8900a"],
    ["100%", "#7a3200"],
  ];
  gradStops.forEach(([offset, color]) => {
    const s = document.createElementNS(NS, "stop");
    s.setAttribute("offset", offset);
    s.setAttribute("stop-color", color);
    rg.appendChild(s);
  });
  defs.appendChild(rg);

  // Glow filter
  const flt = document.createElementNS(NS, "filter");
  flt.setAttribute("id", `gf${uid}`);
  const fe = document.createElementNS(NS, "feGaussianBlur");
  fe.setAttribute("stdDeviation", "2.5");
  fe.setAttribute("result", "blur");
  const fm = document.createElementNS(NS, "feMerge");
  const fn1 = document.createElementNS(NS, "feMergeNode");
  fn1.setAttribute("in", "blur");
  const fn2 = document.createElementNS(NS, "feMergeNode");
  fn2.setAttribute("in", "SourceGraphic");
  fm.appendChild(fn1);
  fm.appendChild(fn2);
  flt.appendChild(fe);
  flt.appendChild(fm);
  defs.appendChild(flt);
  svgEl.appendChild(defs);

  const r = 5;
  const pad = 12;
  const gap = 22;
  const animClasses = ["ba", "bb", "bc", "bd", "be"] as const;
  let idx = 0;

  function mkBulb(x: number, y: number): void {
    const isSpark = idx % 7 === 0;
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", animClasses[idx % animClasses.length]);

    const halo = document.createElementNS(NS, "circle");
    halo.setAttribute("cx", String(x));
    halo.setAttribute("cy", String(y));
    halo.setAttribute("r", String(r + 4));
    halo.setAttribute("fill", "rgba(255,140,0,0.10)");
    g.appendChild(halo);

    const sock = document.createElementNS(NS, "circle");
    sock.setAttribute("cx", String(x));
    sock.setAttribute("cy", String(y));
    sock.setAttribute("r", String(r + 2));
    sock.setAttribute("fill", "#4a0000");
    sock.setAttribute("stroke", "#2a0000");
    sock.setAttribute("stroke-width", "0.5");
    g.appendChild(sock);

    const bulb = document.createElementNS(NS, "circle");
    bulb.setAttribute("cx", String(x));
    bulb.setAttribute("cy", String(y));
    bulb.setAttribute("r", String(r));
    bulb.setAttribute("fill", `url(#bg${uid})`);
    if (isSpark) bulb.setAttribute("filter", `url(#gf${uid})`);
    g.appendChild(bulb);

    const spec = document.createElementNS(NS, "ellipse");
    spec.setAttribute("cx", String(x - 1.3));
    spec.setAttribute("cy", String(y - 1.8));
    spec.setAttribute("rx", "2");
    spec.setAttribute("ry", "1.4");
    spec.setAttribute("fill", "rgba(255,255,240,0.82)");
    g.appendChild(spec);

    svgEl!.appendChild(g);

    if (isSpark) {
      const sg = document.createElementNS(NS, "g");
      sg.setAttribute("class", "bspark");
      ([-45, 0, 45, 90] as const).forEach((angle) => {
        const rad = (angle * Math.PI) / 180;
        const ln = document.createElementNS(NS, "line");
        ln.setAttribute("x1", String(x + Math.cos(rad) * 2));
        ln.setAttribute("y1", String(y + Math.sin(rad) * 2));
        ln.setAttribute("x2", String(x + Math.cos(rad) * 8));
        ln.setAttribute("y2", String(y + Math.sin(rad) * 8));
        ln.setAttribute("stroke", "rgba(255,240,180,0.75)");
        ln.setAttribute("stroke-width", "1.1");
        ln.setAttribute("stroke-linecap", "round");
        sg.appendChild(ln);
      });
      svgEl!.appendChild(sg);
    }

    idx++;
  }

  // Frame kənarlarına bulb yerlər
  const topCnt = Math.floor((W - pad * 2) / gap);
  for (let i = 0; i <= topCnt; i++) mkBulb(pad + (i * (W - pad * 2)) / topCnt, pad);
  for (let i = 0; i <= topCnt; i++) mkBulb(pad + (i * (W - pad * 2)) / topCnt, H - pad);
  const sideCnt = Math.floor((H - pad * 2) / gap);
  for (let i = 1; i < sideCnt; i++) mkBulb(pad, pad + (i * (H - pad * 2)) / sideCnt);
  for (let i = 1; i < sideCnt; i++) mkBulb(W - pad, pad + (i * (H - pad * 2)) / sideCnt);
}

// ─── MovieCard ────────────────────────────────────────────────────────────────

interface MovieCardProps {
  film: Film;
  variant?: CardVariant;
}

function MovieCard({ film, variant = "now" }: MovieCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isComing = variant === "coming";

  const handleEnter = (): void => {
    if (videoRef.current && film.video) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleLeave = (): void => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <div
      className={`mc mc--${isComing ? "coming" : "now"}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <img
        className="mc__poster"
        src={film.poster}
        alt={film.title.join("")}
      />

      {film.video && (
        <video
          ref={videoRef}
          className="mc__video"
          loop
          muted
          playsInline
          src={film.video}
        />
      )}

      <div className="mc__veil" />

      <div className="mc__top-label">
        {isComing ? "Coming Soon" : "Now Playing"}
      </div>

      {film.video && (
        <>
          <div className="mc__teaser">▶ Teaser</div>
          <div className="mc__play-hint">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </>
      )}

      <div className="mc__info">
        <div className={`mc__badge${isComing ? " mc__badge--coming" : ""}`}>
          {film.badge}
        </div>
        <h2 className={`mc__title${isComing ? " mc__title--sm" : ""}`}>
          {film.title[0]}
          {film.title[1] && <em>{film.title[1]}</em>}
        </h2>
        <div className="mc__meta">{film.meta}</div>
      </div>
    </div>
  );
}

// ─── ReelBtn ──────────────────────────────────────────────────────────────────

interface ReelBtnProps {
  direction: "prev" | "next";
  onClick: () => void;
  ariaLabel: string;
}

function ReelBtn({ direction, onClick, ariaLabel }: ReelBtnProps) {
  return (
    <button className="reel-btn" onClick={onClick} aria-label={ariaLabel}>
      <span className="sprocket sp1" />
      <span className="sprocket sp2" />
      <span className="sprocket sp3" />
      <span className="sprocket sp4" />
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        {direction === "prev" ? (
          <path d="M15 18l-6-6 6-6" />
        ) : (
          <path d="M9 18l6-6-6-6" />
        )}
      </svg>
    </button>
  );
}

// ─── SlideNav ─────────────────────────────────────────────────────────────────

interface SlideNavProps {
  total: number;
  current: number;
  onPrev: () => void;
  onNext: () => void;
  onDot: (i: number) => void;
}

function SlideNav({ total, current, onPrev, onNext, onDot }: SlideNavProps) {
  return (
    <div className="slide-nav">
      <ReelBtn direction="prev" onClick={onPrev} ariaLabel="Previous" />

      <div className="slide-nav__dots">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            className={`slide-nav__dot${i === current ? " slide-nav__dot--active" : ""}`}
            onClick={() => onDot(i)}
            aria-label={`Film ${i + 1}`}
          />
        ))}
      </div>

      <ReelBtn direction="next" onClick={onNext} ariaLabel="Next" />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CinemaMarquee() {
  const [nowIdx, setNowIdx]       = useState(0);
  const [comingIdx, setComingIdx] = useState(0);

  const nowFrameRef = useRef<HTMLDivElement>(null);
  const nowSvgRef   = useRef<SVGSVGElement>(null);
  const csFrameRef  = useRef<HTMLDivElement>(null);
  const csSvgRef    = useRef<SVGSVGElement>(null);

  // İlk render + resize
  useEffect(() => {
    const draw = (): void => {
      drawBulbs(nowSvgRef.current, nowFrameRef.current);
      drawBulbs(csSvgRef.current, csFrameRef.current);
    };
    const t1 = setTimeout(draw, 150);
    const t2 = setTimeout(draw, 600); // font load sonrası
    window.addEventListener("resize", draw);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", draw);
    };
  }, []);

  // Kart dəyişəndə bulbları yenilə
  useEffect(() => {
    const t = setTimeout(() => drawBulbs(nowSvgRef.current, nowFrameRef.current), 60);
    return () => clearTimeout(t);
  }, [nowIdx]);

  useEffect(() => {
    const t = setTimeout(() => drawBulbs(csSvgRef.current, csFrameRef.current), 60);
    return () => clearTimeout(t);
  }, [comingIdx]);

  const nowPrev  = useCallback(() => setNowIdx(i => (i - 1 + NOW_SHOWING.length) % NOW_SHOWING.length), []);
  const nowNext  = useCallback(() => setNowIdx(i => (i + 1) % NOW_SHOWING.length), []);
  const csPrev   = useCallback(() => setComingIdx(i => (i - 1 + COMING_SOON.length) % COMING_SOON.length), []);
  const csNext   = useCallback(() => setComingIdx(i => (i + 1) % COMING_SOON.length), []);

  return (
    <div className="cinema-wrap">

      {/* ── NOW SHOWING label ── */}
      <div className="lp">
        <div className="lp-inner">
          <span className="lp-text">Now Showing</span>
        </div>
      </div>

      {/* ── NOW SHOWING frame ── */}
      <div className="now-section">
        <div className="sign-frame now-frame" ref={nowFrameRef}>
          <svg className="bulbs-svg" ref={nowSvgRef} id="now-bulbs" xmlns="http://www.w3.org/2000/svg" />
          <MovieCard film={NOW_SHOWING[nowIdx]} variant="now" />
        </div>
      </div>

      <SlideNav
        total={NOW_SHOWING.length}
        current={nowIdx}
        onPrev={nowPrev}
        onNext={nowNext}
        onDot={setNowIdx}
      />

      {/* ── Connector ── */}
      <div className="connector">
        <div className="pole" />
        <div className="arrow-sign">
          <div className="arrow-inner">
            <span>Coming Up</span>
          </div>
        </div>
        <div className="pole" />
      </div>

      {/* ── COMING SOON label ── */}
      <div className="lp">
        <div className="lp-inner lp-inner--dark">
          <span className="lp-text">Coming Soon</span>
        </div>
      </div>

      {/* ── COMING SOON frame ── */}
      <div className="coming-section">
        <div className="sign-frame coming-frame" ref={csFrameRef}>
          <svg className="bulbs-svg" ref={csSvgRef} id="cs-bulbs" xmlns="http://www.w3.org/2000/svg" />
          <MovieCard film={COMING_SOON[comingIdx]} variant="coming" />
        </div>
      </div>

      <SlideNav
        total={COMING_SOON.length}
        current={comingIdx}
        onPrev={csPrev}
        onNext={csNext}
        onDot={setComingIdx}
      />

    </div>
  );
}