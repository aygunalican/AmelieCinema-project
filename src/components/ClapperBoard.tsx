import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../assets/sass/_clapperboard.scss";

export default function ClapperboardFAB() {
  const [clapping, setClapping] = useState(false);
  const navigate = useNavigate();

  const handleClick = () => {
    if (clapping) return;
    setClapping(true);
    setTimeout(() => {
      setClapping(false);
      navigate("/contact");
    }, 500);
  };

  return (
    <button
      className={`clap-fab${clapping ? " clapping" : ""}`}
      onClick={handleClick}
      aria-label="Contact us"
      title="Contact"
    >
      <svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" width="100" height="100">
        <rect x="10" y="28" width="52" height="36" rx="3"
          fill="#d4b896" stroke="#5c3a1e" strokeWidth="2" />
        <line x1="10" y1="36" x2="62" y2="36" stroke="#5c3a1e" strokeWidth="1.2" />
        <line x1="10" y1="44" x2="62" y2="44" stroke="#8b6040" strokeWidth="0.8" />
        <line x1="10" y1="52" x2="62" y2="52" stroke="#8b6040" strokeWidth="0.8" />
        <line x1="10" y1="58" x2="62" y2="58" stroke="#8b6040" strokeWidth="0.8" />

        {/* Vertical dividers */}
        <line x1="30" y1="36" x2="30" y2="64" stroke="#8b6040" strokeWidth="0.8" />
        <line x1="48" y1="36" x2="48" y2="44" stroke="#8b6040" strokeWidth="0.8" />

        {/* Labels */}
        <text x="15" y="42" fontSize="4.5" fill="#5c3a1e" fontFamily="serif" fontWeight="bold">SCENE</text>
        <text x="33" y="42" fontSize="4.5" fill="#5c3a1e" fontFamily="serif" fontWeight="bold">TAKE</text>
        <text x="51" y="42" fontSize="4.5" fill="#5c3a1e" fontFamily="serif" fontWeight="bold">ROLL</text>
        <text x="15" y="50" fontSize="3.8" fill="#7a5230" fontFamily="serif">DATE</text>
        <text x="33" y="50" fontSize="3.8" fill="#7a5230" fontFamily="serif">SOUND</text>
        <text x="15" y="56" fontSize="3.8" fill="#7a5230" fontFamily="serif">PROD. CO.</text>
        <text x="15" y="62" fontSize="3.8" fill="#7a5230" fontFamily="serif">DIRECTOR</text>

     
        <circle cx="13" cy="31" r="2" fill="#8b6040" stroke="#5c3a1e" strokeWidth="0.8" />
        <circle cx="59" cy="31" r="2" fill="#8b6040" stroke="#5c3a1e" strokeWidth="0.8" />


        <g className="clap-top">
          <rect x="8" y="20" width="56" height="11" rx="2"
            fill="#5c3a1e" stroke="#3d2008" strokeWidth="1.5" />
          <rect x="8"  y="20" width="7"  height="11" fill="#d4b896" rx="1" />
          <rect x="19" y="20" width="7"  height="11" fill="#d4b896" />
          <rect x="30" y="20" width="7"  height="11" fill="#d4b896" />
          <rect x="41" y="20" width="7"  height="11" fill="#d4b896" />
          <rect x="52" y="20" width="7"  height="11" fill="#d4b896" rx="1" />
          <line x1="8" y1="24" x2="64" y2="24" stroke="#3d2008" strokeWidth="0.7" opacity="0.4" />
          <line x1="8" y1="28" x2="64" y2="28" stroke="#3d2008" strokeWidth="0.7" opacity="0.4" />
        </g>

      </svg>
    </button>
  );
}