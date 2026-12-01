import poster1 from "../../public/poster-1.png"
import poster2 from "../../public/poster-2.png"
import poster3 from "../../public/poster-3.png"
import '../assets/sass/_features.scss';

const FEATURES = [
  {
    img: poster1,
    name: "Premium Screening",
    tag: "4K",
    lines: ["Laser Projection", "Dolby Vision", "Atmos Surround"],
    desc: ["4K laser projection with Dolby Vision", "and Atmos surround sound."],
  },
  {
    img: poster2,
    name: "Members Club",
    tag: "VIP",
    lines: ["Exclusive Premieres", "Director Q&As", "Cultural Events"],
    desc: ["Exclusive premieres, director Q&As", "and curated cultural events."],
  },
  {
    img: poster3,
    name: "Grand Lounge",
    tag: "1920",
    lines: ["Pre-show Cocktails", "Artisanal Cuisine", "Heritage Lounge"],
    desc: ["Pre-show cocktails and artisanal", "cuisine in our heritage lounge."],
  },
];

export default function Features() {
  return (
    <section className="features-wrap">
      <div className="feature-row">
        {FEATURES.map((f) => (
          <article className="poster" key={f.name}>
            <div className="poster-img">
              <img src={f.img} alt={f.name} />
            </div>

            <h3 className="poster-title">
              {f.name} <span>{f.tag}</span>
            </h3>

            <ul className="poster-lines">
              {f.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>

            <p className="poster-desc">
              {f.desc[0]}
              <br />
              {f.desc[1]}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}