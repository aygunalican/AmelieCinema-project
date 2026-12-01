import '../assets/sass/_marquee.scss';
import { useT } from '../lib/ui';
import type { UiKey } from '../lib/ui';

const KEYS: UiKey[] = ['mq1','mq2','mq3','mq4','mq5','mq6','mq7','mq8','mq9'];

const chunk = (arr: string[], n: number) =>
  Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

export default function Marquee() {
  const t = useT();
  const blocks = chunk(KEYS.map((k) => t(k)), 3);

  return (
    <div className="marquee-strip">
      <div className="marquee-inner">
        {Array.from({ length: 8 }).map((_, o) =>
          blocks.map((block, b) => (
            <div className="marquee-block" key={`${o}${b}`}>
              {block.map((text, i) => (
                <span className="marquee-text" key={i}>{text}</span>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}