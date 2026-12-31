import React, { useEffect, useState } from "react";
import {
  LuSparkles, LuArrowRight, LuClipboardPaste, LuBrain, LuShieldCheck, LuWandSparkles, LuCircleHelp,
  LuFileText, LuSquareCheckBig, LuQuote, LuCroissant, LuDumbbell, LuPartyPopper, LuStethoscope,
  LuShoppingBag, LuGraduationCap, LuUtensils, LuHouse, LuPlus,
} from "react-icons/lu";

export const EXAMPLES = [
  ["Bakery website", "Web design", LuCroissant, "Hi! We need a modern website for our bakery, quickly. It should show our menu and let people order online. It must look good on phones too. We'll send photos later. Budget is flexible."],
  ["Gym booking app", "Mobile app", LuDumbbell, "Can you make a simple app for our gym ASAP? Members should see class timings and book a slot. My cousin will design the logo."],
  ["College fest posters", "Design", LuPartyPopper, "Need a nice poster and some social media posts for our college fest on 12 February. Keep it professional. We have around 3000 rupees."],
  ["Clinic appointments", "Web app", LuStethoscope, "We want patients to book appointments online instead of calling. The doctor should see the day's list. It should be easy for old people to use. We need it soon."],
  ["Clothing store", "E-commerce", LuShoppingBag, "I sell kurtis on Instagram and want my own online shop. Customers should pick size and colour and pay by UPI. Something classy but not too expensive."],
  ["Coaching centre", "Dashboard", LuGraduationCap, "Make a system to track student attendance and fees. Parents should get a message when fees are due. We have about 200 students. Start next month if possible."],
  ["Restaurant menu", "Digital menu", LuUtensils, "We need a QR code menu for our restaurant tables. Staff must be able to change prices themselves. Add Telugu and English. Make it fast."],
  ["Property listing", "Website", LuHouse, "Build a website to list our rental flats with photos and a contact button. We will update listings weekly. It should look trustworthy."],
];

const PIECES = [
  ["We need a ", ""], ["modern", "unclear"], [" ", ""], ["website for our bakery", "confirmed"], [", ", ""],
  ["quickly", "unclear"], [". It should ", ""], ["show our menu", "confirmed"], [" and ", ""],
  ["let people order online", "confirmed"], [".", ""],
];
const PLAIN = PIECES.map(p => p[0]).join("");

/* Signature moment: a client message gets typed, then marked up. */
function LiveDemo() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [t, setT] = useState(still ? PLAIN.length + 60 : 0);
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setT(v => (v > PLAIN.length + 130 ? 0 : v + 1)), 45);
    return () => clearInterval(id);
  }, [still]);
  const marked = t > PLAIN.length + 8;
  let left = t;
  return (
    <div className="demo" aria-label="Example: a client message marked as confirmed, unclear and missing">
      <div className="demo-head"><i /><i /><i /><span>Example analysis</span></div>
      <p className="bubble client" aria-hidden="true">
        {PIECES.map(([text, kind], i) => {
          const part = text.slice(0, Math.max(0, left));
          left -= text.length;
          return <span key={i} className={kind && marked ? `hl ${kind}` : ""}>{part}</span>;
        })}
        {!marked && <span className="caret" />}
      </p>
      <div className={`demo-result${marked ? " show" : ""}`} aria-hidden="true">
        <span className="badge confirmed">Confirmed: online ordering</span>
        <span className="badge unclear">Unclear: what does “quickly” mean?</span>
        <span className="badge missing">Missing: budget</span>
        <span className="badge missing">Missing: payment method</span>
      </div>
    </div>
  );
}

const STEPS = [
  [LuClipboardPaste, "Paste the message", "Drop in an email or chat message exactly as the client sent it."],
  [LuBrain, "The AI reads it", "A language model picks out deliverables, features, dates, budget and responsibilities."],
  [LuShieldCheck, "The server checks it", "Each quoted phrase is looked up in your text. A quote that is not there is never shown as fact."],
  [LuWandSparkles, "You get a corrected output", "Answer the open questions and copy a clean, complete request."],
];
const FEATURES = [
  [LuQuote, "Proof for every claim", "Confirmed items carry the client's own words."],
  [LuCircleHelp, "Questions worth asking", "Gaps become prioritised questions you can send."],
  [LuFileText, "A brief you can edit", "Unknown fields say “To be confirmed”."],
  [LuSquareCheckBig, "A checklist to work from", "Tick off deliverables as you go."],
];
const FAQ = [
  ["Which AI does BriefReady use?", "A language model served by Adaption AI (currently gemma-4-26b-a4b-it). The app adds its own rules that check the model's quotes and flag common gaps."],
  ["Will it make things up?", "It can still misread a sentence, so review the draft. A quote that does not appear in your message is downgraded to Missing."],
  ["Is my text stored?", "BriefReady has no database and does not log your text. The text is sent to Adaption AI for analysis, so leave out private data."],
  ["Do I need an account?", "No. Open the page, paste and analyse."],
];

export default function Home({ onStart }) {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(el => { el.classList.add("wait"); io.observe(el); });
    return () => io.disconnect();
  }, []);
  const glow = e => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  return (
    <div className="home">
      <div className="aurora" aria-hidden="true"><b /><b /><b /></div>
      <header className="topbar">
        <span className="brand"><LuSparkles aria-hidden="true" /> BriefReady</span>
        <button className="btn" onClick={() => onStart("")}>Get started</button>
      </header>

      <section className="hero">
        <div>
          <h1>Stop guessing what your client meant</h1>
          <p className="lead">BriefReady is an AI assistant that turns a messy client message into a clear brief, shows what is still unknown, and writes the questions to ask.</p>
          <div className="cta">
            <button className="btn big pulse" onClick={() => onStart("")}>Get started <LuArrowRight aria-hidden="true" /></button>
            <a className="btn ghost big" href="#examples" onClick={e => { e.preventDefault(); document.getElementById("examples").scrollIntoView({ behavior: "smooth" }); }}>See examples</a>
          </div>
          <p className="hint">No sign-up. Review every draft before you share it.</p>
        </div>
        <LiveDemo />
      </section>

      <section className="reveal">
        <h2>Vague in. Clear out.</h2>
        <p className="sub">What happens between your paste and your brief.</p>
        <ol className="flow">
          {STEPS.map(([Icon, title, text]) => <li key={title} className="tile" onMouseMove={glow}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></li>)}
        </ol>
      </section>

      <section id="examples" className="reveal">
        <h2>Try a real-world situation</h2>
        <p className="sub">Sample requests we wrote. Pick one and watch it get analysed.</p>
        <div className="examples">
          {EXAMPLES.map(([name, kind, Icon, text]) => (
            <button key={name} className="tile example" onMouseMove={glow} onClick={() => onStart(text)}>
              <span className="ex-icon"><Icon aria-hidden="true" /></span>
              <small>{kind}</small><strong>{name}</strong><span className="ex-text">“{text}”</span>
              <span className="ex-go">Analyse this <LuArrowRight aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="reveal">
        <h2>Ask better. Build once.</h2>
        <p className="sub">Made for freelancers, developers and small teams.</p>
        <div className="flow">
          {FEATURES.map(([Icon, title, text]) => <div key={title} className="tile" onMouseMove={glow}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></div>)}
        </div>
      </section>

      <section className="reveal faq">
        <h2>Questions people ask</h2>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}<LuPlus aria-hidden="true" /></summary><p>{a}</p></details>)}
      </section>

      <section className="reveal final">
        <h2>Clarity before the first line of work</h2>
        <button className="btn big pulse" onClick={() => onStart("")}>Get started <LuArrowRight aria-hidden="true" /></button>
      </section>
      <footer>BriefReady, built for HackTheFuture Hackathon by team davuthmohammadali.250046. Powered by Adaption AI.</footer>
    </div>
  );
}
