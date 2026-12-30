import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LuMessageSquareText, LuListChecks, LuFileText, LuSquareCheckBig, LuCircleHelp, LuSparkles, LuCopy,
  LuRotateCcw, LuPlus, LuTrash2, LuCircleCheck, LuTriangleAlert, LuCircleDashed, LuLayoutGrid, LuTable,
  LuLoaderCircle, LuArrowRight, LuArrowLeft, LuCheck,
} from "react-icons/lu";

const EXAMPLES = [
  ["Bakery website", "Hi! We need a modern website for our bakery, quickly. It should show our menu and let people order online. It must look good on phones too. We'll send photos later. Budget is flexible."],
  ["Gym app", "Can you make a simple app for our gym ASAP? Members should see class timings and book a slot. My cousin will design the logo."],
  ["Event poster", "Need a nice poster and some social media posts for our college fest on 12 February. Keep it professional. We have around 3000 rupees."],
];
const STATES = [
  ["confirmed", "Confirmed", LuCircleCheck],
  ["unclear", "Unclear", LuTriangleAlert],
  ["missing", "Missing", LuCircleDashed],
];
const STEPS = ["Reading the request", "Matching quotes to the client's words", "Drafting the brief and questions"];
const VIEWS = [
  ["message", "Message", LuMessageSquareText],
  ["findings", "Findings", LuListChecks],
  ["brief", "Brief", LuFileText],
  ["checklist", "Checklist", LuSquareCheckBig],
  ["questions", "Questions", LuCircleHelp],
];
const KEY = "briefready-draft";

const store = {
  load() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } },
  save(v) { try { v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } },
};

function highlight(text, findings, active, pick) {
  const spans = [];
  findings.filter(f => f.quote).forEach(f => {
    const start = text.indexOf(f.quote);
    if (start >= 0) spans.push({ start, end: start + f.quote.length, status: f.status, quote: f.quote, label: f.label });
  });
  spans.sort((a, b) => (b.quote === active) - (a.quote === active));
  const taken = [];
  spans.forEach(s => { if (!taken.some(t => s.start < t.end && t.start < s.end)) taken.push(s); });
  taken.sort((a, b) => a.start - b.start);
  const out = [];
  let at = 0;
  taken.forEach(s => {
    out.push(text.slice(at, s.start));
    out.push(
      <button key={s.start} className={`mark ${s.status}${s.quote === active ? " active" : ""}`}
        aria-pressed={s.quote === active} title={`${s.status}: ${s.label}`} onClick={() => pick(s.quote)}>
        {text.slice(s.start, s.end)}
      </button>);
    at = s.end;
  });
  out.push(text.slice(at));
  return out;
}

async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = value;
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}

const rowsFor = value => value.split("\n").reduce((n, line) => n + Math.ceil((line.length + 1) / 36), 0);

function Results({ saved, onReset }) {
  const { data } = saved;
  const [view, setView] = useState("message");
  const [brief, setBrief] = useState(saved.brief);
  const [checklist, setChecklist] = useState(saved.checklist);
  const [questions, setQuestions] = useState(saved.questions);
  const [filter, setFilter] = useState("all");
  const [layout, setLayout] = useState("cards");
  const [active, setActive] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => store.save({ data, brief, checklist, questions }), [data, brief, checklist, questions]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2500); return () => clearTimeout(t); }, [toast]);

  const count = key => data.findings.filter(f => f.status === key).length;
  const done = checklist.filter(c => c.done).length;
  const briefText = () => "PROJECT BRIEF (draft)\n\n" + brief.map(b => `${b.name}:\n${b.value}`).join("\n\n");
  const checklistText = () => "DELIVERABLES CHECKLIST\n" + checklist.filter(c => c.text.trim()).map(c => `[${c.done ? "x" : " "}] ${c.text}`).join("\n");
  const questionText = () => "QUESTIONS FOR THE CLIENT\n" + questions.filter(q => q.text.trim()).map((q, i) => `${i + 1}. ${q.text}`).join("\n");
  const doCopy = async (name, value) => setToast((await copy(value)) ? `Copied ${name}` : "Copy failed. Select the text and copy it yourself.");
  const edit = (setter, id, change) => setter(list => list.map(x => x.id === id ? { ...x, ...change } : x));
  const remove = (setter, id) => setter(list => list.filter(x => x.id !== id));
  const add = (setter, item) => setter(list => [...list, { ...item, id: Date.now() }]);
  const go = next => { setView(next); window.scrollTo(0, 0); };
  const showQuote = quote => { setActive(quote); go("message"); };
  const shown = data.findings.filter(f => filter === "all" || f.status === filter);
  const picked = data.findings.filter(f => f.quote && f.quote === active);
  const index = VIEWS.findIndex(v => v[0] === view);

  return (
    <div className="shell">
      <nav aria-label="Brief sections">
        <div className="brand"><LuSparkles aria-hidden="true" /> BriefReady</div>
        {VIEWS.map(([id, name, Icon]) => (
          <button key={id} className="navitem" aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>
            <Icon aria-hidden="true" /><span>{name}</span>
          </button>
        ))}
        <div className="navactions">
          <button className="btn" onClick={() => doCopy("everything", [briefText(), checklistText(), questionText()].join("\n\n"))}><LuCopy aria-hidden="true" /> Copy all</button>
          <button className="btn ghost" onClick={onReset}><LuRotateCcw aria-hidden="true" /> Start over</button>
        </div>
      </nav>

      <main>
        <div className="mobilebar">
          <strong>BriefReady</strong>
          <button className="btn ghost" onClick={onReset}><LuRotateCcw aria-hidden="true" /> New</button>
          <button className="btn" onClick={() => doCopy("everything", [briefText(), checklistText(), questionText()].join("\n\n"))}><LuCopy aria-hidden="true" /> Copy all</button>
        </div>
        <p className="notice">AI-generated draft. Check it before you share it.</p>

        <div className="meter" role="group" aria-label="Filter findings by status">
          {STATES.map(([key, name, Icon]) => (
            <button key={key} className={`stat ${key}`} aria-pressed={filter === key}
              onClick={() => { setFilter(filter === key ? "all" : key); go("findings"); }}>
              <Icon aria-hidden="true" /><b>{count(key)}</b><span>{name}</span>
            </button>
          ))}
          <div className="ratio" aria-hidden="true">
            {STATES.map(([key]) => <i key={key} className={key} style={{ flexGrow: count(key) }} />)}
          </div>
        </div>

        {view === "message" && (
          <section className="panel">
            <h2>What the client wrote</h2>
            <p className="hint">Tap a highlighted phrase to see how it was read.</p>
            <p className="original">{highlight(data.request, data.findings, active, setActive)}</p>
            {picked.length > 0 && (
              <div className="explain" role="status">
                {picked.map(f => <p key={f.label}><span className={`badge ${f.status}`}>{f.status}</span> <b>{f.label}</b> ({f.category})</p>)}
              </div>
            )}
            {data.vague_terms.length > 0 && (
              <>
                <h3>Vague wording</h3>
                <ul className="vague">{data.vague_terms.map(v => <li key={v.term}><span className="badge unclear">{v.term}</span> {v.reason}</li>)}</ul>
              </>
            )}
          </section>
        )}

        {view === "findings" && (
          <section className="panel">
            <div className="head">
              <h2>{filter === "all" ? "All findings" : `${STATES.find(s => s[0] === filter)[1]} findings`}</h2>
              <div className="toggle" role="group" aria-label="Layout">
                <button aria-pressed={layout === "cards"} onClick={() => setLayout("cards")}><LuLayoutGrid aria-hidden="true" /> Cards</button>
                <button aria-pressed={layout === "table"} onClick={() => setLayout("table")}><LuTable aria-hidden="true" /> Table</button>
              </div>
            </div>
            {filter !== "all" && <button className="btn ghost" onClick={() => setFilter("all")}>Show all</button>}
            {shown.length === 0 && <p className="hint">Nothing in this group.</p>}
            {layout === "cards" ? (
              <ul className="cards">
                {shown.map((f, i) => (
                  <li key={i} className={f.status}>
                    <span className={`badge ${f.status}`}>{f.status}</span> <small>{f.category}</small>
                    <b>{f.label}</b>
                    {f.quote && <button className="quote" onClick={() => showQuote(f.quote)}>“{f.quote}”</button>}
                    {f.note && <em>{f.note}</em>}
                  </li>
                ))}
              </ul>
            ) : (
              <table>
                <thead><tr><th>Item</th><th>Status</th><th>Type</th><th>Client's words</th></tr></thead>
                <tbody>
                  {shown.map((f, i) => (
                    <tr key={i}>
                      <td data-label="Item">{f.label}</td>
                      <td data-label="Status"><span className={`badge ${f.status}`}>{f.status}</span></td>
                      <td data-label="Type">{f.category}</td>
                      <td data-label="Client's words">{f.quote ? <button className="quote" onClick={() => showQuote(f.quote)}>“{f.quote}”</button> : "Not stated"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {view === "brief" && (
          <section className="panel">
            <div className="head"><h2>Project brief</h2>
              <button className="btn" onClick={() => doCopy("the brief", briefText())}><LuCopy aria-hidden="true" /> Copy brief</button></div>
            {brief.map((field, i) => (
              <label key={field.name}>{field.name}
                <textarea rows={rowsFor(field.value)} value={field.value} className={field.value === "To be confirmed" ? "tbc" : ""}
                  onChange={e => setBrief(brief.map((b, j) => j === i ? { ...b, value: e.target.value } : b))} />
              </label>
            ))}
          </section>
        )}

        {view === "checklist" && (
          <section className="panel">
            <div className="head"><h2>Deliverables checklist</h2>
              <button className="btn" onClick={() => doCopy("the checklist", checklistText())}><LuCopy aria-hidden="true" /> Copy checklist</button></div>
            <progress max={checklist.length || 1} value={done} aria-label="Checklist progress" />
            <p className="hint">{done} of {checklist.length} done</p>
            {checklist.map(c => (
              <div className={`row${c.done ? " done" : ""}`} key={c.id}>
                <label className="tick"><input type="checkbox" checked={c.done} onChange={e => edit(setChecklist, c.id, { done: e.target.checked })} /><span className="sr">Done</span></label>
                <input type="text" aria-label="Checklist item" value={c.text} onChange={e => edit(setChecklist, c.id, { text: e.target.value })} />
                <button className="icon" aria-label="Delete item" onClick={() => remove(setChecklist, c.id)}><LuTrash2 aria-hidden="true" /></button>
              </div>
            ))}
            <button className="btn ghost" onClick={() => add(setChecklist, { text: "", done: false })}><LuPlus aria-hidden="true" /> Add item</button>
          </section>
        )}

        {view === "questions" && (
          <section className="panel">
            <div className="head"><h2>Questions for the client</h2>
              <button className="btn" onClick={() => doCopy("the questions", questionText())}><LuCopy aria-hidden="true" /> Copy questions</button></div>
            {questions.map(q => (
              <div className={`question ${q.priority}`} key={q.id}>
                <select aria-label="Priority" value={q.priority} onChange={e => edit(setQuestions, q.id, { priority: e.target.value })}>
                  <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                </select>
                <button className="icon" aria-label="Delete question" onClick={() => remove(setQuestions, q.id)}><LuTrash2 aria-hidden="true" /></button>
                <textarea aria-label="Question" rows={rowsFor(q.text)} value={q.text} onChange={e => edit(setQuestions, q.id, { text: e.target.value })} />
              </div>
            ))}
            <button className="btn ghost" onClick={() => add(setQuestions, { priority: "medium", text: "" })}><LuPlus aria-hidden="true" /> Add question</button>
          </section>
        )}

        <div className="pager">
          {index > 0 ? <button className="btn ghost" onClick={() => go(VIEWS[index - 1][0])}><LuArrowLeft aria-hidden="true" /> {VIEWS[index - 1][1]}</button> : <span />}
          {index < VIEWS.length - 1 && <button className="btn" onClick={() => go(VIEWS[index + 1][0])}>{VIEWS[index + 1][1]} <LuArrowRight aria-hidden="true" /></button>}
        </div>
        <div className={`toast${toast ? " show" : ""}`} role="status">{toast && <><LuCheck aria-hidden="true" /> {toast}</>}</div>
      </main>
    </div>
  );
}

function Start({ onDone }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!busy) return;
    setSeconds(0);
    const t = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  async function analyse() {
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(130000),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      onDone({
        data: body,
        brief: body.brief,
        checklist: body.checklist.map((t, id) => ({ id, text: t, done: false })),
        questions: body.questions.map((q, id) => ({ ...q, id })),
      });
    } catch (e) {
      setError(e.name === "TimeoutError" || e instanceof TypeError || e instanceof SyntaxError
        ? "Could not reach the server. Please try again." : e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="start">
      <header>
        <div className="brand"><LuSparkles aria-hidden="true" /> BriefReady</div>
        <h1>Find the gaps in a client request before you start work</h1>
        <p>Paste the message. You get a draft brief, what is still unclear, and the questions to ask.</p>
      </header>
      <section className="panel">
        <label htmlFor="request">Client's request</label>
        <textarea id="request" rows="7" maxLength="8000" value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && text.trim().length >= 20 && !busy) analyse(); }}
          placeholder="Build a modern website quickly…" />
        <p className="hint">{text.length} of 8000 characters. The text is sent to Adaption AI, so leave out private data.</p>
        <div className="chips">
          <span>Try an example:</span>
          {EXAMPLES.map(([name, value]) => <button key={name} disabled={busy} onClick={() => setText(value)}>{name}</button>)}
        </div>
        <button className="btn big" disabled={busy || text.trim().length < 20} onClick={analyse}>
          {busy ? <><LuLoaderCircle className="spin" aria-hidden="true" /> Analysing</> : <>Analyse request <LuArrowRight aria-hidden="true" /></>}
        </button>
        {busy && (
          <div role="status">
            <ol className="steps">{STEPS.map((s, i) => <li key={s} className={seconds >= i * 6 ? "on" : ""}>{s}</li>)}</ol>
            {seconds > 15 && <p className="hint">Still working. The first request after a quiet period can take about a minute.</p>}
          </div>
        )}
        {error && <p className="error" role="alert"><LuTriangleAlert aria-hidden="true" /> {error}</p>}
      </section>
    </main>
  );
}

function App() {
  const [saved, setSaved] = useState(store.load);
  return saved
    ? <Results saved={saved} onReset={() => { if (confirm("Discard this brief and start again?")) { store.save(null); setSaved(null); } }} />
    : <Start onDone={setSaved} />;
}

createRoot(document.getElementById("root")).render(<App />);
