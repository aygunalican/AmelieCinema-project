import { useEffect, useRef, useState } from "react";
import "../assets/sass/_countdown.scss";

interface CountdownProps {
  from?: number;
  onDone: () => void;
}

export default function Countdown({ from = 3, onDone }: CountdownProps) {
  const [n, setN] = useState(from);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (n === 0) {
      doneRef.current();
      return;
    }
    const t = setTimeout(() => setN((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [n]);

  if (n === 0) return null;

  return (
    <div className="leader">
      <div className="leader-ring">
        <div className="leader-sweep" key={`s${n}`} />
      </div>
      <div className="leader-cross" />
      <span className="leader-num" key={`n${n}`}>{n}</span>
    </div>
  );
}