import { useEffect, useState } from "react";
import "../assets/sass/_hero.scss";
import { useT } from "../lib/ui";
interface HeroProps {
  onClose: () => void;
}


const FILM_GIF =
  "https://i.pinimg.com/originals/3b/1a/7d/3b1a7d37b25f2d7d25128d864c0f6b10.gif";

import type { UiKey } from "../lib/ui";

const LINES: UiKey[] = ["heroL1", "heroL2", "heroL3", "heroL4", "heroL5", "heroL6"];

export default function Hero({ onClose }: HeroProps) {
  const [line, setLine] = useState(0);
const t = useT()


  useEffect(() => {
    const t = window.setInterval(
      () => setLine((l) => (l + 1) % LINES.length),
      3800
    );
    return () => window.clearInterval(t);
  }, []);

  return (
    <section className="hero">

      <svg className="svg-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="screen-curve" clipPathUnits="objectBoundingBox">
            <path d="M0.012,0 Q0.5,0.075 0.988,0 Q1,0.5 0.988,1 Q0.5,0.925 0.012,1 Q0,0.5 0.012,0 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="hero-hall">
 
        <div className="hero-ceiling" />

        
        <div className="side-seats side-seats-l" />
        <div className="side-seats side-seats-r" />

        
        <div className="screen-3d">
          <div className="screen-glow" />
          <div className="screen-surface">
            <img className="hero-gif" src={FILM_GIF} alt="" />
            <div className="screen-curve-shade" />
            <div className="screen-flicker" />
            <div className="screen-glare" />
            <div className="screen-edge" />
          </div>
        </div>
      </div>

     
      <div className="hero-dust" />
      <div className="hero-grain" />
      <div className="hero-vignette" />

      <div className="hero-content">
        <div className="hero-eyebrow rv rv-1">
   
        </div>


        <h1 className="hero-title rv rv-2 m">
          <img src="/title.png" alt="Amélie Cinema" />
        </h1>

        <p className="hero-sub rv rv-3">
          <span key={line} className="hero-line">
         {t(LINES[line])}
          </span>
        </p>

        <div className="hero-actions rv rv-4">
         <button className="btn-primary">{t('nowShowing')}</button>
         
        </div>

    
      </div>

 
    </section>
  );
}