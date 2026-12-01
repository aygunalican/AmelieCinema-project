import React, { useEffect, useRef, useState } from "react";

import "../assets/sass/_contact.scss";
import { supabase } from "../utils/supabase";
import { useT } from "../lib/ui";


const DIGITS = [3, 7, 1];

const HOLE_FIRST = -33;
const HOLE_STEP = 26.4;
const STOP = 60;

const holeAngle = (idx: number) => HOLE_FIRST - HOLE_STEP * idx;
const digitToIdx = (d: number) => (d === 0 ? 9 : d - 1);

type Status = "idle" | "sending" | "sent" | "error";

const Contact = () => {
  const t = useT() 
  const form = useRef<HTMLFormElement>(null);
  const timers = useRef<number[]>([]);
  const [anim, setAnim] = useState({ rot: 0, ms: 0, ease: "linear" });
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const dial = (step: number) => {
    const idx = digitToIdx(DIGITS[step]);
    const target = STOP - holeAngle(idx);
    const go = 260 + target * 3.4;
    const back = 500 + target * 3.8;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setAnim({ rot: target, ms: go, ease: "cubic-bezier(.45,.05,.25,1)" });
    timers.current.push(
      window.setTimeout(() => setAnim({ rot: 0, ms: back, ease: "cubic-bezier(.25,.6,.35,1)" }), go + 220)
    );
  };

  const sendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;

    const fd = new FormData(form.current!);
    const name = String(fd.get("from_name") ?? "").trim();
    const email = String(fd.get("from_email") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();
    if (name.length < 2 || message.length < 3) return setStatus("error");

    setStatus("sending");
    const { error } = await supabase.from("messages").insert({ name, email, message });
    if (error) return setStatus("error");

    setStatus("sent");
    form.current?.reset();
    window.setTimeout(() => setStatus("idle"), 3500);
  };

const btnText = status === "sending" ? t('sending') : status === "sent" ? t('sent') : status === "error" ? t('tryAgain') : t('send');

  return (
    <section className="contact">
      <div className="contact-bar" />

      <div className="contact-body">
        {/* bilet */}
        <form ref={form} onSubmit={sendMessage} className="ticket">
          <input type="hidden" name="from_service" value="Contact form" />

          <div className="t-stub">
            <b className="t-admit">admit one</b>
            <span className="t-gen">general admission</span>
          </div>

          <div className="t-main">
            <h2 className="t-title">contact us</h2>

            <div className="t-fields">
              <div className="field">
                <label htmlFor="from_name">name *</label>
                <input id="from_name" name="from_name" type="text" placeholder="Ali Aliyev" required onFocus={() => dial(0)} />
              </div>
              <div className="field">
                <label htmlFor="from_email">email *</label>
                <input id="from_email" name="from_email" type="email" placeholder="aliyev@gmail.com" required onFocus={() => dial(1)} />
              </div>
              <div className="field field--grow">
                <label htmlFor="message">message</label>
                <textarea id="message" name="message" placeholder="Tell us about your idea…" onFocus={() => dial(2)} />
              </div>
            </div>

            <button type="submit" className={`submit-btn ${status}`} disabled={status === "sending"}>
              {btnText}
            </button>
          </div>

          <div className="t-barcode" aria-hidden="true">
            <i />
          </div>
        </form>

        {/* dairəvi telefon diski (dial.png) */}
        <div className="dial" aria-hidden="true">
          <div
            className="dial-plate"
            style={{ transform: `rotate(${anim.rot}deg)`, transition: `transform ${anim.ms}ms ${anim.ease}` }}
          >
            <img className="dial-img" src="/dial.png" alt="" draggable={false} />
          </div>
          <div className="dial-center">
            <span>Contact</span>
            <span>Us</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;