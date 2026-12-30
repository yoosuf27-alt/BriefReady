import React, { useState } from "react";
import { createRoot } from "react-dom/client";

const EXAMPLE = "Hi! We need a modern website for our bakery, quickly. It should show our menu and let people order online. It must look good on phones too. We'll send photos later. Budget is flexible.";
const GROUPS = [["confirmed", "Confirmed"], ["unclear", "Unclear"], ["missing", "Missing"]];

function highlight(text, findings, active) {
  const spans = [];
  findings.filter(f => f.quote).forEach(f => {
    const start = text.indexOf(f.quote);
    if (start >= 0) spans.push({ start, end: start + f.quote.length, status: f.status, quote: f.quote });
  });
  // The tapped quote goes first so it wins where quotes overlap.
  spans.sort((a, b) => (b.quote === active) - (a.quote === active));
  const taken = [];
  spans.forEach(s => { if (!taken.some(t => s.start < t.end && t.start < s.end)) taken.push(s); });
  taken.sort((a, b) => a.start - b.start);
  const out = [];
  let at = 0;
  taken.forEach((s, i) => {
    out.push(text.slice(at, s.start));
    out.push(<mark key={i} className={s.status + (s.quote === active ? " active" : "")}>{text.slice(s.start, s.end)}</mark>);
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

function Results({ data, onReset }) {
  const [brief, setBrief] = useState(data.brief);
  const [checklist, setChecklist] = useState(data.checklist.map((text, id) => ({ id, text, done: false })));
  const [questions, setQuestions] = useState(data.questions.map((q, id) => ({ ...q, id })));
  const [active, setActive] = useState("");
  const [status, setStatus] = useState("");
  const [nextId, setNextId] = useState(1000);

  const briefText = () => "PROJECT BRIEF (draft)\n\n" + brief.map(b => `${b.name}:\n${b.value}`).join("\n\n");
  const checklistText = () => "DELIVERABLES CHECKLIST\n" + checklist.filter(c => c.text.trim()).map(c => `[${c.done ? "x" : " "}] ${c.text}`).join("\n");
  const questionText = () => "QUESTIONS FOR THE CLIENT\n" + questions.filter(q => q.text.trim()).map((q, i) => `${i + 1}. ${q.text}`).join("\n");
  const doCopy = async (name, value) => {
    setStatus((await copy(value)) ? `Copied ${name}.` : "Copy failed. Select the text and copy it manually.");
  };
  const edit = (setter, id, change) => setter(list => list.map(x => x.id === id ? { ...x, ...change } : x));
  const remove = (setter, id) => setter(list => list.filter(x => x.id !== id));
  const add = (setter, item) => { setter(list => [...list, { ...item, id: nextId }]); setNextId(nextId + 1); };

  return (
    <div>
      <p className="notice">AI-generated draft. Review it before sharing.</p>
      <section className="card">
        <h2>Original request</h2>
        <p className="original">{highlight(data.request, data.findings, active)}</p>
      </section>
      <div className="columns">
        {GROUPS.map(([key, title]) => {
          const items = data.findings.filter(f => f.status === key);
          return (
            <section key={key} className={"card " + key}>
              <h2>{title} <span>{items.length}</span></h2>
              {items.length === 0 && <p className="muted">Nothing here.</p>}
              {items.map((f, i) => (
                <button key={i} className="finding" onClick={() => setActive(f.quote)}>
                  <small>{f.category}</small>
                  <strong>{f.label}</strong>
                  {f.quote && <q>{f.quote}</q>}
                  {f.note && <em>{f.note}</em>}
                </button>
              ))}
            </section>
          );
        })}
      </div>
      {data.vague_terms.length > 0 && (
        <section className="card">
          <h2>Vague wording</h2>
          <ul>{data.vague_terms.map(v => <li key={v.term}><mark className="unclear">{v.term}</mark> {v.reason}</li>)}</ul>
        </section>
      )}
      <section className="card">
        <h2>Editable project brief</h2>
        {brief.map((field, i) => (
          <label key={field.name}>{field.name}
            <textarea rows={field.value.split("\n").reduce((n, line) => n + Math.ceil((line.length + 1) / 32), 0)} value={field.value}
              className={field.value === "To be confirmed" ? "tbc" : ""}
              onChange={e => setBrief(brief.map((b, j) => j === i ? { ...b, value: e.target.value } : b))} />
          </label>
        ))}
        <button onClick={() => doCopy("the brief", briefText())}>Copy brief</button>
      </section>
      <section className="card">
        <h2>Deliverables checklist</h2>
        {checklist.map(c => (
          <div className="row" key={c.id}>
            <input type="checkbox" aria-label="Done" checked={c.done} onChange={e => edit(setChecklist, c.id, { done: e.target.checked })} />
            <input type="text" aria-label="Checklist item" value={c.text} onChange={e => edit(setChecklist, c.id, { text: e.target.value })} />
            <button className="plain" aria-label="Delete item" onClick={() => remove(setChecklist, c.id)}>✕</button>
          </div>
        ))}
        <button className="plain" onClick={() => add(setChecklist, { text: "", done: false })}>+ Add item</button>
        <button onClick={() => doCopy("the checklist", checklistText())}>Copy checklist</button>
      </section>
      <section className="card">
        <h2>Questions for the client</h2>
        {questions.map(q => (
          <div className="row" key={q.id}>
            <select aria-label="Priority" value={q.priority} onChange={e => edit(setQuestions, q.id, { priority: e.target.value })}>
              <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
            </select>
            <textarea aria-label="Question" rows="2" value={q.text} onChange={e => edit(setQuestions, q.id, { text: e.target.value })} />
            <button className="plain" aria-label="Delete question" onClick={() => remove(setQuestions, q.id)}>✕</button>
          </div>
        ))}
        <button className="plain" onClick={() => add(setQuestions, { priority: "medium", text: "" })}>+ Add question</button>
        <button onClick={() => doCopy("the questions", questionText())}>Copy questions</button>
      </section>
      <div className="bar">
        <button onClick={() => doCopy("everything", [briefText(), checklistText(), questionText()].join("\n\n"))}>Copy all</button>
        <button className="plain" onClick={onReset}>Start over</button>
        <span role="status">{status}</span>
      </div>
    </div>
  );
}

function App() {
  const [text, setText] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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
      setData(body);
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.name === "TimeoutError" || e instanceof TypeError || e instanceof SyntaxError
        ? "Could not reach the server. Please try again." : e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <header>
        <h1>BriefReady</h1>
        <p>Turn a vague client request into a clear, actionable brief.</p>
      </header>
      {data ? <Results data={data} onReset={() => { setData(null); setText(""); }} /> : (
        <section className="card">
          <label htmlFor="request">Paste the client's request</label>
          <textarea id="request" rows="8" maxLength="8000" value={text} onChange={e => setText(e.target.value)}
            placeholder="e.g. Build a modern website quickly…" />
          <p className="muted">{text.length} / 8000. Your text is sent to Adaption AI for analysis, so leave out passwords and private data.</p>
          <button disabled={busy || text.trim().length < 20} onClick={analyse}>{busy ? "Analysing…" : "Analyse request"}</button>
          <button className="plain" disabled={busy} onClick={() => setText(EXAMPLE)}>Try an example</button>
          {busy && <p role="status">Reading the request. This can take up to a minute.</p>}
          {error && <p className="error" role="alert">{error}</p>}
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
