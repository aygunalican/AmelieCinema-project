import { useEffect } from "react";
import "../assets/sass/global.scss";
import Hero from "../components/Hero";
import Marquee from "../components/Marquee";
import Features from "../components/Features";
import ComingSoon from "../components/ComingSoon";
import CinemaMarquee from "../components/CinemaMarquee";
import ClapperboardFAB from "../components/ClapperBoard";
import NowShowing from "../components/NowShowing";
export default function Home() {

  useEffect(() => {
    if (!document.querySelector(".ci-stage")) {
      document.documentElement.classList.add("site-lit");
    }
  }, []);

  // Hero-dakı düymə: introu yenidən göstərir
  const replayIntro = () => {
    sessionStorage.removeItem("amelie-intro-seen");
    document.documentElement.classList.remove("site-lit");
    window.scrollTo(0, 0);
    window.location.reload();
  };

  return (
    <div className="site">
      <Hero onClose={replayIntro} />
      <Marquee />
      <Features />
      <NowShowing />
      <ComingSoon />
     
      <ClapperboardFAB />
    </div>
  );
}