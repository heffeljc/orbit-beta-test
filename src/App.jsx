import { useState, useCallback } from "react";

const STEPS = [
  { id: "setup", type: "setup" },
  { id: "intro", type: "intro" },
  { id: "ob1", section: "Onboarding", type: "task", tag: "Task 1 of 7", title: "Create your account", prompt: "Open Orbit and sign up for a new account. Go through the process naturally, as if you'd just downloaded the app.", hasStars: false, feedback: "Anything confusing or unexpected during signup?" },
  { id: "ob2", section: "Onboarding", type: "task", tag: "Task 2 of 7", title: "Set up your profile", prompt: "Now set up your profile however feels right to you — name, photo, preferences, whatever the app offers.", hasStars: false, feedback: "Was there anything you expected here that wasn't available?" },
  { id: "sh1", section: "Shared Orbits", type: "task", tag: "Task 3 of 7", title: "Create a Shared Orbit", prompt: "Set up a Shared Orbit as if you were creating a shared calendar space with a close partner. You can use a fake email for the invite.", hasStars: true, feedback: "Did you understand what a Shared Orbit was before you created it? What confused you, if anything?" },
  { id: "sh2", section: "Shared Orbits", type: "task", tag: "Task 4 of 7", title: "Explore fairness tracking", prompt: "Find and explore the fairness / time equity features inside your Shared Orbit. Take a look around.", hasStars: true, feedback: "Would this feature be useful to you? Is there anything you'd want to track that isn't there?" },
  { id: "sc1", section: "Scheduling & Sync", type: "task", tag: "Task 5 of 7", title: "Add an event", prompt: "Add an event to your Orbit calendar — any kind of event feels fine here.", hasStars: false, feedback: "How did this compare to adding an event in your usual calendar app?" },
  { id: "sc2", section: "Scheduling & Sync", type: "task", tag: "Task 6 of 7", title: "Connect an external calendar", prompt: "Try connecting your Google or Apple calendar to Orbit. Take it as far as you're comfortable.", hasStars: true, feedback: "How did you feel about granting Orbit access to your calendar? Did the result look like what you expected?" },
  { id: "sc3", section: "Scheduling & Sync", type: "task", tag: "Task 7 of 7", title: "Find shared availability", prompt: "Imagine you want to find a time to hang out with someone in your Shared Orbit. Try to figure out when you're both free.", hasStars: true, feedback: "Was that easier or harder than you expected? What would have made it faster?" },
  { id: "debrief", type: "debrief" },
  { id: "complete", type: "complete" },
];

const taskSteps = STEPS.filter(s => s.type === "task");

const diffColors = {
  easy: { bg: "#EAF3DE", border: "#639922", text: "#3B6D11" },
  ok:   { bg: "#FAEEDA", border: "#BA7517", text: "#854F0B" },
  hard: { bg: "#FCEBEB", border: "#A32D2D", text: "#791F1F" },
};

function Stars({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)} onClick={() => onChange(i)}
          style={{ fontSize: 24, cursor: "pointer", color: (hover || value) >= i ? "#EF9F27" : "#ccc", lineHeight: 1 }}>★</span>
      ))}
    </div>
  );
}

function DiffSeg({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {[["easy","Easy"],["ok","Some friction"],["hard","Frustrating"]].map(([val, label]) => {
        const active = value === val;
        const c = diffColors[val];
        return (
          <button key={val} onClick={() => onChange(val)} style={{
            flex: 1, padding: "7px 4px", fontSize: 12, borderRadius: 8,
            border: `0.5px solid ${active ? c.border : "#ddd"}`,
            background: active ? c.bg : "#f5f5f5",
            color: active ? c.text : "#888",
            cursor: "pointer", fontFamily: "inherit",
          }}>{label}</button>
        );
      })}
    </div>
  );
}

function ProgBar({ pct }) {
  return (
    <div style={{ height: 4, background: "#eee", borderRadius: 99, marginBottom: 24 }}>
      <div style={{ height: 4, borderRadius: 99, background: "#7F77DD", width: `${pct}%`, transition: "width 0.3s" }} />
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background: "#fff", border: "0.5px solid #e0e0e0", borderRadius: 12, padding: "18px 20px", marginBottom: 12, ...style }}>
      {children}
    </div>
  );
}

function Label({ children }) {
  return <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>{children}</div>;
}

function Btn({ children, onClick, disabled, ghost }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: "9px 22px", fontSize: 14, fontWeight: 500, borderRadius: 8,
      cursor: disabled ? "not-allowed" : "pointer",
      border: "0.5px solid #ccc",
      background: ghost ? "transparent" : "#fff",
      color: ghost ? "#888" : "#111",
      opacity: disabled ? 0.5 : 1,
      fontFamily: "inherit",
    }}>{children}</button>
  );
}

function StepDot({ done, active, num }) {
  return (
    <div style={{
      width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, flexShrink: 0,
      background: done ? "#EAF3DE" : active ? "#EEEDFE" : "#f5f5f5",
      color: done ? "#3B6D11" : active ? "#534AB7" : "#bbb",
      border: `1.5px solid ${done ? "#639922" : active ? "#7F77DD" : "#e0e0e0"}`,
    }}>{done ? "✓" : num}</div>
  );
}

export default function OrbitTestFormspree() {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [formId, setFormId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState("");
  const [setupStep, setSetupStep] = useState(1);

  const step = STEPS[current];
  const progress = Math.round((current / (STEPS.length - 1)) * 100);

  const upd = useCallback((key, val) => setAnswers(a => ({ ...a, [key]: val })), []);
  const next = () => { setCurrent(c => c + 1); window.scrollTo(0, 0); };
  const prev = () => { setCurrent(c => c - 1); window.scrollTo(0, 0); };

  async function submit() {
    setSubmitting(true);
    setSubmitErr("");

    const payload = {
      _subject: `Orbit Beta Test — ${answers["tester_name"] || "Anonymous"} — ${new Date().toLocaleDateString()}`,
      timestamp: new Date().toISOString(),
      tester_name: answers["tester_name"] || "Anonymous",
      tester_email: answers["tester_email"] || "",
    };

    taskSteps.forEach(s => {
      payload[`${s.id}__difficulty`] = answers[s.id + "_diff"] || "—";
      if (s.hasStars) payload[`${s.id}__stars`] = answers[s.id + "_stars"] ? `${answers[s.id + "_stars"]}/5` : "—";
      payload[`${s.id}__notes`] = answers[s.id + "_note"] || "";
    });

    payload["nps"] = answers["nps"] !== undefined ? `${answers["nps"]}/10` : "—";
    payload["description"] = answers["desc"] || "";
    payload["best_moment"] = answers["best"] || "";
    payload["biggest_frustration"] = answers["worst"] || "";
    payload["missing_feature"] = answers["missing"] || "";
    payload["other_notes"] = answers["other"] || "";

    try {
      const endpoint = formId.startsWith("http") ? formId : `https://formspree.io/f/${formId}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        next();
      } else {
        setSubmitErr(data.error || "Formspree rejected the submission. Double-check your form ID and try again.");
      }
    } catch (e) {
      setSubmitErr("Network error — check your connection and try again.");
      console.error(e);
    }
    setSubmitting(false);
  }

  // SETUP SCREEN
  if (step.type === "setup") {
    const setupSteps = [
      {
        title: "Create a free Formspree account",
        body: <>Go to <a href="https://formspree.io/register" target="_blank" rel="noreferrer" style={{ color: "#534AB7" }}>formspree.io/register</a> and sign up. The free plan handles up to 50 submissions/month — plenty for a beta round.</>,
      },
      {
        title: "Create a new form",
        body: <>Once logged in, click <strong>New Form</strong>. Name it something like "Orbit Beta Test". Set the email to wherever you want responses delivered.</>,
      },
      {
        title: "Copy your form ID or endpoint",
        body: <>On your form's dashboard you'll see a URL like <code style={{ fontFamily: "monospace", background: "#f0f0f0", padding: "2px 6px", borderRadius: 4, fontSize: 12 }}>https://formspree.io/f/xyzabcde</code>. Paste the full URL or just the ID below.</>,
      },
    ];

    return (
      <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, padding: "24px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
          <span style={{ fontSize: 20 }}>🪐</span>
          <span style={{ fontSize: 11, color: "#7F77DD", letterSpacing: "0.1em", textTransform: "uppercase" }}>Orbit — Admin Setup</span>
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 6 }}>Set up response collection</h1>
        <p style={{ fontSize: 14, color: "#666", lineHeight: 1.6, marginBottom: 28 }}>Takes about 2 minutes. Responses will land in your email and Formspree dashboard every time a tester submits.</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
          {setupSteps.map((s, i) => {
            const num = i + 1;
            const done = setupStep > num;
            const active = setupStep === num;
            return (
              <div key={num} onClick={() => setSetupStep(num)} style={{
                border: `0.5px solid ${active ? "#7F77DD" : done ? "#c3e6c3" : "#e0e0e0"}`,
                borderRadius: 12, padding: "14px 16px", cursor: "pointer",
                background: active ? "#faf9ff" : done ? "#f8fdf5" : "#fff",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <StepDot done={done} active={active} num={num} />
                  <span style={{ fontSize: 14, fontWeight: 500, color: active ? "#222" : done ? "#3B6D11" : "#aaa" }}>{s.title}</span>
                </div>
                {active && <div style={{ fontSize: 13, color: "#555", lineHeight: 1.6, marginTop: 10, marginLeft: 40 }}>{s.body}</div>}
              </div>
            );
          })}
        </div>

        <Card>
          <Label>Paste your Formspree form ID or full URL</Label>
          <input
            type="text"
            placeholder="xyzabcde  or  https://formspree.io/f/xyzabcde"
            value={formId}
            onChange={e => { setFormId(e.target.value.trim()); setSetupStep(3); }}
            style={{ width: "100%", padding: "8px 12px", fontSize: 13, borderRadius: 8, border: `0.5px solid ${formId ? "#7F77DD" : "#ccc"}`, fontFamily: "monospace", boxSizing: "border-box" }}
          />
          {formId && <div style={{ fontSize: 12, color: "#3B6D11", marginTop: 6 }}>✓ Endpoint ready</div>}
        </Card>

        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn onClick={() => { setSetupStep(3); next(); }} disabled={!formId}>Save & continue →</Btn>
        </div>
        <p style={{ fontSize: 12, color: "#aaa", marginTop: 10 }}>This screen is admin-only. Testers start from the next screen.</p>
      </div>
    );
  }

  // INTRO
  if (step.type === "intro") return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, padding: "24px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
        <span style={{ fontSize: 20 }}>🪐</span>
        <span style={{ fontSize: 11, color: "#7F77DD", letterSpacing: "0.1em", textTransform: "uppercase" }}>Orbit — Beta Test</span>
      </div>
      <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 8 }}>Welcome, and thank you.</h1>
      <p style={{ fontSize: 14, color: "#666", lineHeight: 1.6, marginBottom: 20 }}>
        This self-guided test takes about 20–30 minutes. You'll try out a few features and leave feedback as you go. There are no right answers — we're testing the app, not you.
      </p>
      <ul style={{ listStyle: "none", marginBottom: 24 }}>
        {["Work through each task at your own pace", "Rate difficulty honestly — friction is data", "Leave notes wherever something feels off or delightful", "You can stop at any time"].map((b, i) => (
          <li key={i} style={{ display: "flex", gap: 10, fontSize: 14, color: "#666", padding: "4px 0" }}>
            <span style={{ color: "#7F77DD", flexShrink: 0 }}>→</span>{b}
          </li>
        ))}
      </ul>
      <Card>
        <Label>Your name and email (optional — helps us follow up)</Label>
        <div style={{ display: "flex", gap: 10 }}>
          <input type="text" placeholder="Name" value={answers["tester_name"] || ""} onChange={e => upd("tester_name", e.target.value)}
            style={{ flex: 1, padding: "8px 12px", fontSize: 13, borderRadius: 8, border: "0.5px solid #ccc", fontFamily: "inherit" }} />
          <input type="email" placeholder="Email" value={answers["tester_email"] || ""} onChange={e => upd("tester_email", e.target.value)}
            style={{ flex: 1, padding: "8px 12px", fontSize: 13, borderRadius: 8, border: "0.5px solid #ccc", fontFamily: "inherit" }} />
        </div>
      </Card>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <Btn onClick={next}>Start the test →</Btn>
        <Btn ghost onClick={prev}>← Settings</Btn>
      </div>
    </div>
  );

  // TASK
  if (step.type === "task") return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, padding: "24px 0" }}>
      <ProgBar pct={progress} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <span style={{ fontSize: 11, background: "#f0f0f0", border: "0.5px solid #e0e0e0", borderRadius: 6, padding: "3px 10px", color: "#666" }}>{step.tag}</span>
        <span style={{ fontSize: 11, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>{step.section}</span>
      </div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 14 }}>{step.title}</h2>
      <div style={{ borderLeft: "2px solid #7F77DD", background: "#f7f6ff", borderRadius: "0 8px 8px 0", padding: "12px 14px", marginBottom: 16, fontSize: 14, color: "#222", lineHeight: 1.6 }}>
        {step.prompt}
      </div>
      {step.hasStars && (
        <Card>
          <Label>How smooth was this?</Label>
          <Stars value={answers[step.id + "_stars"] || 0} onChange={v => upd(step.id + "_stars", v)} />
        </Card>
      )}
      <Card>
        <Label>How difficult was this task?</Label>
        <DiffSeg value={answers[step.id + "_diff"] || ""} onChange={v => upd(step.id + "_diff", v)} />
      </Card>
      <Card>
        <Label>{step.feedback}</Label>
        <textarea value={answers[step.id + "_note"] || ""} onChange={e => upd(step.id + "_note", e.target.value)} placeholder="Share your thoughts..."
          style={{ width: "100%", minHeight: 72, fontSize: 13, fontFamily: "inherit", resize: "vertical", padding: "8px 10px", borderRadius: 8, border: "0.5px solid #ccc", boxSizing: "border-box" }} />
      </Card>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <Btn onClick={next}>Next →</Btn>
        {current > 1 && <Btn ghost onClick={prev}>Back</Btn>}
      </div>
    </div>
  );

  // DEBRIEF
  if (step.type === "debrief") {
    const nps = answers["nps"];
    return (
      <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, padding: "24px 0" }}>
        <ProgBar pct={100} />
        <div style={{ fontSize: 11, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 20 }}>Final questions</div>
        <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 10 }}>One last section</h2>
        <p style={{ fontSize: 14, color: "#666", lineHeight: 1.6, marginBottom: 20 }}>Almost done. These big-picture questions help us understand how Orbit fits into your life.</p>
        {[
          { key: "desc", q: "In one sentence, how would you describe Orbit to a friend?", ph: "Orbit is..." },
          { key: "best", q: "What was the best moment — something that clicked or felt right?", ph: "The moment that worked..." },
          { key: "worst", q: "What was the most frustrating moment?", ph: "The moment that didn't work..." },
          { key: "missing", q: "Is there a feature you expected that was missing?", ph: "I kept looking for..." },
          { key: "other", q: "Anything else you want us to know?", ph: "Open thoughts..." },
        ].map(({ key, q, ph }) => (
          <Card key={key}>
            <Label>{q}</Label>
            <textarea value={answers[key] || ""} onChange={e => upd(key, e.target.value)} placeholder={ph}
              style={{ width: "100%", minHeight: 64, fontSize: 13, fontFamily: "inherit", resize: "vertical", padding: "8px 10px", borderRadius: 8, border: "0.5px solid #ccc", boxSizing: "border-box" }} />
          </Card>
        ))}
        <Card>
          <Label>How likely are you to actually use Orbit? (0 = not at all, 10 = definitely)</Label>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
            {[0,1,2,3,4,5,6,7,8,9,10].map(i => (
              <button key={i} onClick={() => upd("nps", i)} style={{
                width: 44, height: 36, fontSize: 13, borderRadius: 8,
                border: `0.5px solid ${nps === i ? "#7F77DD" : "#ddd"}`,
                background: nps === i ? "#EEEDFE" : "#f5f5f5",
                color: nps === i ? "#3C3489" : "#666",
                cursor: "pointer", fontFamily: "inherit", fontWeight: nps === i ? 600 : 400,
              }}>{i}</button>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#aaa" }}>
            <span>Not at all</span><span>Definitely</span>
          </div>
        </Card>
        {submitErr && (
          <div style={{ background: "#FCEBEB", color: "#791F1F", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 12 }}>
            {submitErr}
          </div>
        )}
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <Btn onClick={submit} disabled={submitting}>{submitting ? "Submitting..." : "Submit feedback →"}</Btn>
          <Btn ghost onClick={prev}>Back</Btn>
        </div>
      </div>
    );
  }

  // COMPLETE
  if (step.type === "complete") return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, padding: "24px 0" }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>🌌</div>
      <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 8 }}>You're done — thank you.</h1>
      <p style={{ fontSize: 14, color: "#666", lineHeight: 1.6, marginBottom: 20 }}>
        Your responses have been submitted. The Orbit team will receive them via email and their Formspree dashboard.
      </p>
      <div style={{ background: "#EAF3DE", color: "#3B6D11", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 24 }}>
        ✓ Successfully submitted via Formspree
      </div>
      <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 12 }}>What you submitted</h2>
      <Card>
        {taskSteps.map(s => {
          const diff = answers[s.id + "_diff"] || "";
          const stars = answers[s.id + "_stars"];
          const note = answers[s.id + "_note"] || "";
          const c = diffColors[diff];
          return (
            <div key={s.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "0.5px solid #eee" }}>
                <span style={{ fontWeight: 500, fontSize: 13 }}>{s.title}</span>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {stars && <span style={{ color: "#EF9F27", fontSize: 13 }}>{"★".repeat(stars)}{"☆".repeat(5 - stars)}</span>}
                  {diff && <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, background: c.bg, color: c.text }}>
                    {diff === "easy" ? "Easy" : diff === "ok" ? "Some friction" : "Frustrating"}
                  </span>}
                </div>
              </div>
              {note && <div style={{ fontSize: 12, color: "#888", padding: "6px 0 10px", borderBottom: "0.5px solid #eee" }}>{note}</div>}
            </div>
          );
        })}
      </Card>
      <Card style={{ marginTop: 16 }}>
        {[
          ["Tester", answers["tester_name"] || "Anonymous"],
          ["NPS", answers["nps"] !== undefined ? `${answers["nps"]}/10` : "—"],
          ["One sentence", answers["desc"]],
          ["Best moment", answers["best"]],
          ["Biggest frustration", answers["worst"]],
          ["Missing feature", answers["missing"]],
        ].filter(([,v]) => v).map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: "0.5px solid #eee", fontSize: 13 }}>
            <span style={{ color: "#888", flexShrink: 0 }}>{k}</span>
            <span style={{ textAlign: "right", color: "#111" }}>{v}</span>
          </div>
        ))}
      </Card>
    </div>
  );

  return null;
}
