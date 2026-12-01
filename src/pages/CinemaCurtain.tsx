// import { useState, useEffect } from "react";
// import ticket from '../assets/images/download.png'
// import scene from '../assets/images/cin.png'
// import cam from '../assets/images/cam.png'
// const FILMS = [
//   { id: 1, title: "Inception", genre: "Sci-Fi Thriller", year: 2010, rating: "8.8", img: "https://i.pinimg.com/1200x/0c/f4/05/0cf40547b47115ace665a3b0c73f18e9.jpg" },
//   { id: 2, title: "The Godfather", genre: "Crime Drama", year: 1972, rating: "9.2", img: "https://i.pinimg.com/736x/13/55/6b/13556bf3ba0daf64f648188f83390863.jpg" },
//   { id: 3, title: "Interstellar", genre: "Sci-Fi Epic", year: 2014, rating: "8.6", img: "https://i.pinimg.com/1200x/76/b0/44/76b0441bab36032fe37550ba8937cf3f.jpg" },
//   { id: 4, title: "Parasite", genre: "Thriller Drama", year: 2019, rating: "8.5", img: "https://i.pinimg.com/736x/ea/e5/8d/eae58da8fe413674544cd64c09fc5ebb.jpg" },
//   { id: 5, title: "Dune", genre: "Sci-Fi Adventure", year: 2021, rating: "8.0", img: "https://i.pinimg.com/736x/eb/f2/d9/ebf2d960f882aa492f0f8483fd8d4872.jpg" },
//   { id: 6, title: "The Dark Knight", genre: "Action Drama", year: 2008, rating: "9.0", img: "https://i.pinimg.com/1200x/15/eb/c2/15ebc23bb4fa14a7af2250a981520ed9.jpg" },
// ];

// const NAV_LINKS = ["Home", "Now Showing", "Coming Soon", "Members", "About"];

// function CurtainSVG({ side }:any) {
//   const isLeft = side === "left";
//   const id = `c${side}`;
//   return (
//     <svg width="100%" height="100%" viewBox="0 0 400 900" preserveAspectRatio="none"
//       style={{ position: "absolute", inset: 0, display: "block" }}>
//       <defs>
//         <linearGradient id={`${id}base`} x1="0%" y1="0%" x2="100%" y2="0%">
//           <stop offset="0%" stopColor="#2a0000" />
//           <stop offset="8%" stopColor="#6a0808" />
//           <stop offset="18%" stopColor="#4e0000" />
//           <stop offset="30%" stopColor="#8B0000" />
//           <stop offset="42%" stopColor="#700000" />
//           <stop offset="55%" stopColor="#9a1212" />
//           <stop offset="68%" stopColor="#5c0000" />
//           <stop offset="80%" stopColor="#7a0a0a" />
//           <stop offset="92%" stopColor="#4a0000" />
//           <stop offset="100%" stopColor={isLeft ? "#1e0000" : "#2a0000"} />
//         </linearGradient>
//         <linearGradient id={`${id}vign`} x1="0%" y1="0%" x2="0%" y2="100%">
//           <stop offset="0%" stopColor="rgba(0,0,0,0.55)" />
//           <stop offset="15%" stopColor="rgba(0,0,0,0.1)" />
//           <stop offset="80%" stopColor="rgba(0,0,0,0.05)" />
//           <stop offset="100%" stopColor="rgba(0,0,0,0.65)" />
//         </linearGradient>
//         <linearGradient id={`${id}edge`} x1={isLeft ? "0%" : "100%"} y1="0%" x2={isLeft ? "100%" : "0%"} y2="0%">
//           <stop offset="0%" stopColor="rgba(0,0,0,0)" />
//           <stop offset="100%" stopColor="rgba(0,0,0,0.55)" />
//         </linearGradient>
//       </defs>
  
//       <rect width="400" height="900" fill={`url(#${id}base)`} />
// =
//       {[0,52,104,156,208,260,312,364].map((x,i)=>(
//         <rect key={`s${i}`} x={x} width={7} height="900" fill="rgba(0,0,0,0.38)" />
//       ))}
    
//       {[26,78,130,182,234,286,338,390].map((x,i)=>(
//         <rect key={`h${i}`} x={x} width={16} height="900" fill="rgba(200,80,60,0.14)" />
//       ))}
//       {/* Subtle wave shape to fold */}
//       {[52,156,260,364].map((x,i)=>(
//         <path key={`w${i}`}
//           d={`M${x},0 Q${x+10},225 ${x},450 Q${x-10},675 ${x},900`}
//           stroke="rgba(0,0,0,0.18)" strokeWidth="2" fill="none" />
//       ))}
//      =
//       <rect width="400" height="900" fill={`url(#${id}vign)`} />
    
//       <rect width="400" height="900" fill={`url(#${id}edge)`} />
//     </svg>
//   );
// }

// export default function NightClub() {
//   const [phase, setPhase] = useState("curtain");
//   const [curtainOpen, setCurtainOpen] = useState(false);
//   const [siteVisible, setSiteVisible] = useState(false);
//   const [navScrolled, setNavScrolled] = useState(false);
//   const [activeNav, setActiveNav] = useState("Home");

//   useEffect(() => {
//     document.body.style.overflow = phase === "open" ? "" : "hidden";
//     return () => { document.body.style.overflow = ""; };
//   }, [phase]);

//   useEffect(() => {
//     const onScroll = () => setNavScrolled(window.scrollY > 60);
//     window.addEventListener("scroll", onScroll);
//     return () => window.removeEventListener("scroll", onScroll);
//   }, []);

//   const handlePlay = () => {
//     if (phase !== "curtain") return;
//     setPhase("opening");
//     setCurtainOpen(true);
//     setTimeout(() => setSiteVisible(true), 1500);
//     setTimeout(() => setPhase("open"), 300);
//   };

//   return (
//     <>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Bebas+Neue&display=swap');
//         *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
//         :root{
//           --gold:#C9A84C;--gold-light:#E8C97A;--gold-dim:#8A6E2F;
//           --cream:#F5EDD6;--dark:#080404;--dark-card:#100808;
//           --muted:rgba(245,237,214,0.5);
//         }
//         html{scroll-behavior:smooth;}
//         body{background:var(--dark);color:var(--cream);font-family:'Cormorant Garamond',serif;overflow-x:hidden;}

//         /* CURTAIN STAGE */
//         .stage{
//           position:fixed;inset:0;z-index:600;
//           background:#050202;
//           transition:opacity 0.6s ease 1.6s;
//         }
//         .stage.gone{opacity:0;pointer-events:none;}

//         /* Curtain halves */
//         .c-half{
//           position:absolute;top:0;bottom:0;width:50%;
//           overflow:hidden;
//           transition:transform 1.7s cubic-bezier(0.77,0,0.18,1);
//         }
//         .c-half.left{left:0;transform-origin:left;}
//         .c-half.right{right:0;transform-origin:right;}
//         .c-half.left.open{transform:translateX(-100%);}
//         .c-half.right.open{transform:translateX(100%);}

//         /* Center seam shadow */
//         .seam{
//           position:absolute;top:0;bottom:0;
//           width:6px;z-index:5;pointer-events:none;
//           background:rgba(0,0,0,0.7);
//           left:calc(50% - 3px);
//           transition:opacity 0.4s ease 0.8s;
//         }
//         .seam.hide{opacity:0;}

//         /* Valance */
//         .valance{
//           position:absolute;top:0;left:0;right:0;height:48px;z-index:20;
//           background:linear-gradient(to bottom,#100000,#6a0000 70%,#8B0000);
//           border-bottom:2.5px solid var(--gold-dim);
//           transition:opacity 0.5s ease 0.9s;
//         }
//         .valance.hide{opacity:0;}
//         .fringe-row{
//           position:absolute;bottom:-18px;left:0;right:0;
//           height:18px;display:flex;
//         }
//         .fringe-item{
//           flex:1;height:18px;
//           background:var(--gold-dim);
//           clip-path:polygon(10% 0%,50% 100%,90% 0%);
//         }

//         /* Spotlight overlay */
//         .spotlight-wrap{
//           position:absolute;inset:0;z-index:15;
//           display:flex;align-items:center;justify-content:center;
//           pointer-events:none;
//           transition:opacity 0.7s ease 0.9s;
//         }
//         .spotlight-wrap.hide{opacity:0;}
//         .spotlight-circle{
//           width:min(56vw,540px);
//           aspect-ratio:1;border-radius:50%;
//           background:radial-gradient(circle at 50% 44%,
//             rgba(255,170,110,0.26) 0%,
//             rgba(230,90,50,0.15) 35%,
//             rgba(180,40,10,0.07) 62%,
//             transparent 76%
//           );
//           box-shadow:
//             0 0 140px 70px rgba(220,60,20,0.16),
//             inset 0 0 60px 10px rgba(255,110,60,0.09);
//           display:flex;align-items:center;justify-content:center;
//           flex-direction:column;gap:14px;
//           pointer-events:all;
//         }

//         /* Play button */
//         .play-btn{
//           width:76px;height:76px;border-radius:50%;
//           border:2px solid rgba(201,168,76,0.65);
//           background:rgba(0,0,0,0.5);
//           backdrop-filter:blur(6px);
//           display:flex;align-items:center;justify-content:center;
//           cursor:pointer;
//           transition:all 0.3s ease;
//           position:relative;
//         }
//         .play-btn:hover{
//           border-color:var(--gold);
//           background:rgba(100,0,0,0.55);
//           transform:scale(1.1);
//           box-shadow:0 0 32px rgba(201,168,76,0.35);
//         }
//         .play-btn:active{transform:scale(0.97);}

//         /* Pulse ring */
//         .play-btn::after{
//           content:'';position:absolute;inset:-8px;
//           border-radius:50%;border:1px solid rgba(201,168,76,0.25);
//           animation:pulse 2.4s ease-out infinite;
//         }
//         @keyframes pulse{
//           0%{transform:scale(1);opacity:0.7;}
//           100%{transform:scale(1.5);opacity:0;}
//         }

//         /* Welcome text */
//         .welcome-block{text-align:center;}
//         .welcome-script{
//           font-family:'Great Vibes',cursive;
//           font-size:clamp(38px,5.5vw,72px);
//           color:var(--cream);
//           text-shadow:0 2px 24px rgba(201,168,76,0.5),0 0 60px rgba(201,168,76,0.18);
//           line-height:1;display:block;
//         }
//         .welcome-sub{
//           font-family:'Cormorant Garamond',serif;font-style:italic;
//           font-size:clamp(10px,1.3vw,13px);letter-spacing:5px;
//           color:rgba(201,168,76,0.65);margin-top:9px;
//           text-transform:uppercase;display:block;
//         }

//         /* Bottom letterbox */
//         .lb-top,.lb-bottom{
//           position:absolute;left:0;right:0;height:3px;z-index:25;
//           background:var(--gold-dim);
//         }
//         .lb-top{top:48px;}
//         .lb-bottom{bottom:0;}

//         /* SITE */
//         .site{opacity:0;transition:opacity 1s ease;}
//         .site.visible{opacity:1;}

//         /* NAVBAR */
//         .navbar{position:fixed;top:0;left:0;right:0;z-index:200;display:flex;align-items:center;justify-content:space-between;padding:0 48px;height:68px;transition:all 0.4s ease;}
//         .navbar.scrolled{background:rgba(8,4,4,0.94);backdrop-filter:blur(16px);border-bottom:1px solid rgba(201,168,76,0.13);height:58px;}
//         .nav-logo{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:3px;cursor:pointer;}
//         .nav-logo span:first-child{color:var(--gold);}
//         .nav-logo span:last-child{color:var(--cream);}
//         .nav-links{display:flex;gap:36px;list-style:none;}
//         .nav-links li{font-family:'Cormorant Garamond',serif;font-size:14px;letter-spacing:2.5px;text-transform:uppercase;color:var(--muted);cursor:pointer;position:relative;padding-bottom:4px;transition:color 0.25s;}
//         .nav-links li::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:var(--gold);transform:scaleX(0);transition:transform 0.3s ease;}
//         .nav-links li:hover,.nav-links li.active{color:var(--gold);}
//         .nav-links li:hover::after,.nav-links li.active::after{transform:scaleX(1);}
//         .nav-cta{padding:9px 24px;border:1px solid var(--gold-dim);color:var(--gold);font-family:'Cormorant Garamond',serif;font-size:13px;letter-spacing:2px;text-transform:uppercase;cursor:pointer;background:transparent;transition:all 0.3s;}
//         .nav-cta:hover{background:var(--gold);color:var(--dark);}

//         /* HERO */
//    .hero{
//     min-height:100vh;
//     display:flex;
//     align-items:center;
//     justify-content:center;
//     position:relative;
//     overflow:hidden;
//     background:
//       radial-gradient(ellipse 80% 60% at 50% 100%,rgba(139,0,0,0.28) 0%,transparent 70%),
//       linear-gradient(to bottom,#080404 0%,#110707 60%,#080404 100%);
// }

// .hero::before{
//     content:"";
//     position:absolute;
//     inset:0;

//     background-image:url("https://i.pinimg.com/originals/3b/1a/7d/3b1a7d37b25f2d7d25128d864c0f6b10.gif");
//     background-size:cover;
//     background-position:center;
//     background-repeat:no-repeat;

//     opacity:0.25;
//     z-index:0;
// }

// .hero-content{
//     position:relative;
//     z-index:2;
// }
//         .hero-bg-text{position:absolute;font-family:'Bebas Neue',sans-serif;font-size:clamp(130px,20vw,300px);letter-spacing:20px;color:rgba(139,0,0,0.055);user-select:none;white-space:nowrap;top:50%;transform:translateY(-50%);pointer-events:none;}
//         .hero-content{text-align:center;position:relative;z-index:2;animation:fadeUp 1s ease both;animation-delay:0.2s;}
//         @keyframes fadeUp{from{opacity:0;transform:translateY(40px);}to{opacity:1;transform:translateY(0);}}
//         .hero-eyebrow{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:14px;letter-spacing:6px;color:var(--gold-dim);margin-bottom:18px;display:flex;align-items:center;gap:16px;justify-content:center;}
//         .eyebrow-line{width:60px;height:1px;background:var(--gold-dim);}
//         .hero-title{font-family:'Bebas Neue',sans-serif;font-size:clamp(72px,13vw,168px);letter-spacing:8px;line-height:0.9;margin-bottom:20px;}
//         .hero-title .gold{color:var(--gold);} .hero-title .white{color:var(--cream);}
//         .hero-sub{font-family:'Great Vibes',cursive;font-size:clamp(26px,3.8vw,50px);color:var(--muted);margin-bottom:48px;text-shadow:0 0 30px rgba(201,168,76,0.14);}
//         .hero-actions{display:flex;gap:20px;justify-content:center;}
//         .btn-primary{
//     padding:16px 48px;


      

//     background-size:cover;
//     background-position:center;
//     background-repeat:no-repeat;
// background-color:var(--gold);
//     color:var(--cream);
//     border:none;

//     font-family:'Bebas Neue',sans-serif;
//     font-size:16px;
//     letter-spacing:4px;
//     cursor:pointer;

//     transition:all 0.3s;
// }
//         .btn-primary:hover{background:var(--gold-light);transform:translateY(-2px);}
//         .btn-secondary{padding:16px 48px;background:transparent;color:var(--cream);border:1px solid rgba(245,237,214,0.22);font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:4px;cursor:pointer;transition:all 0.3s;}
//         .btn-secondary:hover{border-color:var(--gold-dim);color:var(--gold);transform:translateY(-2px);}
//         .hero-scroll-hint{position:absolute;bottom:32px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--muted);font-size:11px;letter-spacing:3px;text-transform:uppercase;animation:bounce 2.2s infinite;}
//         @keyframes bounce{0%,100%{transform:translateX(-50%) translateY(0);}50%{transform:translateX(-50%) translateY(7px);}}
//         .scroll-line{width:1px;height:36px;background:linear-gradient(to bottom,var(--gold-dim),transparent);}

//         /* MARQUEE */
//         .marquee-strip{width:100%;overflow:hidden;border-top:1px solid rgba(201,168,76,0.1);border-bottom:1px solid rgba(201,168,76,0.1);padding:13px 0;background:linear-gradient(to right,#1c0000 0%,#200808 50%,#1c0000 100%);}
//         .marquee-inner{display:flex;animation:marquee 22s linear infinite;width:max-content;white-space:nowrap;}
//         @keyframes marquee{from{transform:translateX(0);}to{transform:translateX(-50%);}}
//         .marquee-text{font-family:'Bebas Neue',sans-serif;font-size:14px;letter-spacing:6px;color:var(--gold-dim);padding:0 44px;}
//         .marquee-dot{color:var(--gold);}

//         /* FEATURES */
//         .features-wrap{padding:60px 48px 0;max-width:1200px;margin:0 auto;}
//         .feature-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px;background:rgba(201,168,76,0.07);border:1px solid rgba(201,168,76,0.07);}
//         .feature-item{padding:42px 32px;background:var(--dark-card);text-align:center;transition:background 0.3s;}
//         .feature-item:hover{background:rgba(139,0,0,0.1);}
//  .feature-icon{
//   width: 140px;
//   height: 120px;
//   object-fit: cover;
//   display: block;
//   margin: 0 auto 16px;
//   border-radius: 10px;
// }
//         .feature-name{font-family:'Bebas Neue',sans-serif;font-size:20px;letter-spacing:3px;color:var(--gold);margin-bottom:10px;}
//         .feature-desc{font-size:14px;line-height:1.7;color:var(--muted);font-style:italic;}

//         /* SECTION */
//         .section{padding:90px 48px;max-width:1200px;margin:0 auto;}
//         .section-header{display:flex;align-items:center;gap:20px;margin-bottom:54px;}
//         .section-title{font-family:'Bebas Neue',sans-serif;font-size:46px;letter-spacing:4px;color:var(--cream);}
//         .section-title span{color:var(--gold);}
//         .section-line{flex:1;height:1px;background:linear-gradient(to right,var(--gold-dim),transparent);}
//         .section-number{font-family:'Cormorant Garamond',serif;font-style:italic;color:var(--gold-dim);font-size:13px;letter-spacing:3px;}

//         /* FILMS */
//         .film-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:22px;}
//         .film-card{background:var(--dark-card);border:1px solid rgba(201,168,76,0.07);overflow:hidden;position:relative;cursor:pointer;transition:transform 0.4s ease,border-color 0.3s;animation:fadeUp 0.6s ease both;}
//         .film-card:hover{transform:translateY(-8px);border-color:rgba(201,168,76,0.28);}
//         .film-card:nth-child(1){animation-delay:.1s}.film-card:nth-child(2){animation-delay:.2s}.film-card:nth-child(3){animation-delay:.3s}.film-card:nth-child(4){animation-delay:.4s}.film-card:nth-child(5){animation-delay:.5s}.film-card:nth-child(6){animation-delay:.6s}
//         .film-img{width:100%;aspect-ratio:2/3;object-fit:cover;display:block;filter:saturate(0.7) brightness(0.82);transition:filter 0.4s,transform 0.6s;}
//         .film-card:hover .film-img{filter:saturate(1) brightness(0.93);transform:scale(1.04);}
//         .film-overlay{position:absolute;inset:0;background:linear-gradient(to top,rgba(8,4,4,0.97) 0%,transparent 55%);display:flex;flex-direction:column;justify-content:flex-end;padding:22px;}
//         .film-rating{position:absolute;top:12px;right:12px;background:rgba(8,4,4,0.8);border:1px solid var(--gold-dim);color:var(--gold);font-family:'Bebas Neue',sans-serif;font-size:17px;padding:4px 10px;letter-spacing:2px;}
//         .film-genre{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:11px;letter-spacing:3px;color:var(--gold-dim);text-transform:uppercase;margin-bottom:5px;}
//         .film-name{font-family:'Cormorant Garamond',serif;font-size:21px;font-weight:600;color:var(--cream);line-height:1.2;margin-bottom:4px;}
//         .film-year{font-size:11px;color:var(--muted);letter-spacing:2px;}
//         .film-watch-btn{margin-top:12px;padding:9px 0;width:100%;background:transparent;border:1px solid var(--gold-dim);color:var(--gold);font-family:'Cormorant Garamond',serif;font-size:12px;letter-spacing:3px;text-transform:uppercase;cursor:pointer;opacity:0;transform:translateY(8px);transition:all 0.35s ease;}
//         .film-card:hover .film-watch-btn{opacity:1;transform:translateY(0);background:rgba(201,168,76,0.07);}
//         .film-watch-btn:hover{background:var(--gold) !important;color:var(--dark) !important;}

//         /* FOOTER */
//         .footer{border-top:1px solid rgba(201,168,76,0.1);padding:48px;text-align:center;}
//         .footer-logo{font-family:'Bebas Neue',sans-serif;font-size:34px;letter-spacing:4px;margin-bottom:8px;}
//         .footer-logo span:first-child{color:var(--gold);}.footer-logo span:last-child{color:var(--cream);}
//         .footer-tagline{font-family:'Great Vibes',cursive;font-size:22px;color:var(--muted);margin-bottom:28px;}
//         .footer-links{display:flex;gap:28px;justify-content:center;list-style:none;margin-bottom:28px;}
//         .footer-links li{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);cursor:pointer;transition:color 0.25s;}
//         .footer-links li:hover{color:var(--gold);}
//         .footer-copy{font-size:11px;color:rgba(245,237,214,0.22);letter-spacing:1px;}
//       `}</style>

//       {/* ═══════════ CURTAIN STAGE ═══════════ */}
//       <div className={`stage ${phase === "open" ? "gone" : ""}`}>

//         {/* Left curtain */}
//         <div className={`c-half left ${curtainOpen ? "open" : ""}`}>
//           <CurtainSVG side="left" />
//         </div>

//         {/* Right curtain */}
//         <div className={`c-half right ${curtainOpen ? "open" : ""}`}>
//           <CurtainSVG side="right" />
//         </div>

//         {/* Center seam */}
//         <div className={`seam ${curtainOpen ? "hide" : ""}`} />

//         {/* Valance */}
//         <div className={`valance ${curtainOpen ? "hide" : ""}`}>
//           <div className="fringe-row">
//             {Array.from({ length: 110 }).map((_, i) => <div key={i} className="fringe-item" />)}
//           </div>
//         </div>
//         <div className="lb-top" />

//         {/* Spotlight + welcome */}
//         <div className={`spotlight-wrap ${curtainOpen ? "hide" : ""}`}>
//           <div className="spotlight-circle">
//             <button className="play-btn" onClick={handlePlay} aria-label="Enter site">
//               <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
//                 <polygon points="7,3 23,13 7,23" fill="#C9A84C" />
//               </svg>
//             </button>
//             <div className="welcome-block">
//               <span className="welcome-script">Welcome to <br/> Amélie Cinema</span>
//               <span className="welcome-sub"></span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ═══════════ MAIN SITE ═══════════ */}
//       <div className={`site ${siteVisible ? "visible" : ""}`}>

//         {/* NAVBAR */}
//         <nav className={`navbar ${navScrolled ? "scrolled" : ""}`}>
//           <div className="nav-logo"><span>Amélie </span><span>Cinema</span></div>
//           <ul className="nav-links">
//             {NAV_LINKS.map(link => (
//               <li key={link} className={activeNav === link ? "active" : ""}
//                 onClick={() => setActiveNav(link)}>{link}</li>
//             ))}
//           </ul>
//           <button className="nav-cta">Get Tickets</button>
//         </nav>

//         {/* HERO */}
//         <section className="hero">
//           <div className="hero-bg-text">CINEMA</div>
//           <div className="hero-content">
//             <div className="hero-eyebrow">
//               <span className="eyebrow-line" />online CinemaWorld<span className="eyebrow-line" />
//             </div>
//             <div className="hero-title">
//               <span className="gold">Amélie Cinema</span>
//               {/* <span className="white">CLUB</span> */}
//             </div>
//             <p className="hero-sub">feel the movies</p>
//             <div className="hero-actions">
//               <button className="btn-primary">Now Showing</button>
//               <button className="btn-secondary">Explore Films</button>
//             </div>
//           </div>
//           <div className="hero-scroll-hint">
//             <div className="scroll-line" /><span>Scroll</span>
//           </div>
//         </section>

//         {/* MARQUEE */}
//         <div className="marquee-strip">
//           <div className="marquee-inner">
//             {Array.from({ length: 2 }).map((_, o) =>
//               ["NOW SHOWING","DOLBY ATMOS","4K ULTRA HD","PREMIUM SEATS","MEMBERS CLUB","OPENING NIGHT","EXCLUSIVE SCREENINGS"].map((t, i) => (
//                 <span className="marquee-text" key={`${o}${i}`}>{t} <span className="marquee-dot">✦</span></span>
//               ))
//             )}
//           </div>
//         </div>

//         {/* FEATURES */}
//         <div className="features-wrap">
//           <div className="feature-row">
//             {[
//               {  icon:ticket, name: "Premium Screening", desc: "4K laser projection with Dolby Vision and Atmos surround sound." },
//               { icon: scene, name: "Members Club", desc: "Exclusive premieres, director Q&As and curated cultural events." },
//               { icon: cam, name: "Grand Lounge", desc: "Pre-show cocktails and artisanal cuisine in our heritage lounge." },
//             ].map(f => (
//               <div className="feature-item" key={f.name}>
//                 <img src={f.icon}  className="feature-icon"/>
//                 <div className="feature-name">{f.name}</div>
//                 <p className="feature-desc">{f.desc}</p>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* FILMS */}
//         <section className="section">
//           <div className="section-header">
//             <div className="section-number">01</div>
//             <h2 className="section-title">Now <span>Showing</span></h2>
//             <div className="section-line" />
//           </div>
//           <div className="film-grid">
//             {FILMS.map(film => (
//               <div className="film-card" key={film.id}>
//                 <img src={film.img} alt={film.title} className="film-img" />
//                 <div className="film-overlay">
//                   <div className="film-genre">{film.genre}</div>
//                   <div className="film-name">{film.title}</div>
//                   <div className="film-year">{film.year}</div>
//                   <button className="film-watch-btn">Book Seats</button>
//                 </div>
//                 <div className="film-rating">★ {film.rating}</div>
//               </div>
//             ))}
//           </div>
//         </section>

//         {/* FOOTER */}
//         <footer className="footer">
//           <div className="footer-logo"><span>NIGHT</span><span>CLUB</span></div>
//           <p className="footer-tagline">feel the movies</p>
//           <ul className="footer-links">
//             {["Privacy","Terms","Contact","Press","Careers"].map(l=><li key={l}>{l}</li>)}
//           </ul>
//           <p className="footer-copy">© 2026 NightClub CinemaWorld. All rights reserved.</p>
//         </footer>
//       </div>
//     </>
//   );
// }