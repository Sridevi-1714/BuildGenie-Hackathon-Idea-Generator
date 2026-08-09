import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import ArchDiagram from "./ArchDiagram";

const DOMAINS = ["Healthcare", "Education", "Finance", "Transport", "Environment", "Agriculture", "Cybersecurity", "Social Impact"];
const ALL_STACKS = ["React", "FastAPI", "Node.js", "Flutter", "Python", "MongoDB", "PostgreSQL", "Firebase", "Docker", "TensorFlow"];
const DIFFICULTIES = ["beginner", "intermediate", "advanced"];

const LOADING_STEPS = [
  { icon: "💡", label: "Generating ideas with IdeaAgent" },
  { icon: "🔍", label: "Scoring with CriticAgent" },
  { icon: "✨", label: "Refining best idea" },
  { icon: "📋", label: "Building project plan" },
  { icon: "💻", label: "Scaffolding code" },
];

function getScoreColor(score) {
  if (score >= 8) return "#68d391";
  if (score >= 6) return "#f6ad55";
  return "#fc8181";
}

function LoadingView() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep(s => (s < LOADING_STEPS.length - 1 ? s + 1 : s));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="loading-state">
      <div className="loading-ring" />
      <p style={{ color: "var(--muted)", fontSize: 14 }}>Running AI pipeline…</p>
      <div className="loading-steps">
        {LOADING_STEPS.map((step, i) => (
          <div
            key={i}
            className={`loading-step ${i === activeStep ? "active" : i < activeStep ? "done" : ""}`}
          >
            <span className="step-icon">{i < activeStep ? "✅" : step.icon}</span>
            {step.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [form, setForm] = useState({
    domain: "Healthcare",
    tech_stack: ["React", "FastAPI"],
    theme: "",
    team_size: 2,
    duration_hours: 24,
    difficulty: "intermediate",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleStack = (tech) => {
    setForm(f => ({
      ...f,
      tech_stack: f.tech_stack.includes(tech)
        ? f.tech_stack.filter(t => t !== tech)
        : [...f.tech_stack, tech],
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);
    try {
      const { data } = await axios.post("http://localhost:8000/api/generate", form);
      setResult(data.data);
    } catch (err) {
      alert("Error: " + err.message);
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result.code_scaffold || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <div className="app-wrapper">
        {/* Header */}
        <div className="header">
          <div className="header-badge">
            <div className="header-badge-dot" />
            AI-Powered Hackathon Tool
          </div>
          <h1>BuildGenie</h1>
          <p>From idea to code scaffold in seconds — powered by multi-agent AI</p>
        </div>

        {/* Form Card */}
        <div className="card" style={{ animationDelay: "0.1s" }}>
          <div className="card-title">⚙ Project Parameters</div>

          <div className="form-grid">
            <div className="field">
              <label>Domain</label>
              <div className="select-wrap">
                <select value={form.domain} onChange={e => setForm({ ...form, domain: e.target.value })}>
                  {DOMAINS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Theme / Problem Area</label>
              <input
                placeholder="e.g. blind people, rural areas…"
                value={form.theme}
                onChange={e => setForm({ ...form, theme: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Team Size</label>
              <input
                type="number" min={1} max={10}
                value={form.team_size}
                onChange={e => setForm({ ...form, team_size: +e.target.value })}
              />
            </div>
            <div className="field">
              <label>Duration (hours)</label>
              <input
                type="number" min={4} max={72}
                value={form.duration_hours}
                onChange={e => setForm({ ...form, duration_hours: +e.target.value })}
              />
            </div>
            <div className="field">
              <label>Difficulty</label>
              <div className="select-wrap">
                <select value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
                  {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="field" style={{ marginTop: 20 }}>
            <label>Tech Stack</label>
            <div className="stack-pills">
              {ALL_STACKS.map(tech => (
                <div
                  key={tech}
                  className={`stack-pill ${form.tech_stack.includes(tech) ? "active" : ""}`}
                  onClick={() => toggleStack(tech)}
                >
                  {tech}
                </div>
              ))}
            </div>
          </div>

          <button className="generate-btn" onClick={handleSubmit} disabled={loading}>
            <span className="btn-shimmer" />
            {loading ? "⏳ Running pipeline…" : "⚡ Generate Ideas"}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="card">
            <LoadingView />
          </div>
        )}

        {/* Results */}
        {result && (
          <>
            {/* Stage 1 & 2 */}
            <div className="card section-enter" style={{ animationDelay: "0s" }}>
              <div className="stage-header">
                <span className="stage-num">Stage 1 – 2</span>
                <h2>Generated Ideas & Scores</h2>
              </div>
              <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 24 }}>
                3 ideas scored by the Critic Agent on Innovation, Feasibility, and Impact (out of 10 each).
              </p>

              {result.raw_ideas.map((idea, i) => {
                const score = result.scores[i];
                const isBest = result.best_idea.title === idea.title;
                return (
                  <div key={i} className={`idea-card ${isBest ? "best" : ""}`}>
                    <div className="idea-top">
                      <div className="idea-title">{isBest ? "🏆 " : `${i + 1}. `}{idea.title}</div>
                      <div className={`score-badge ${isBest ? "best" : "normal"}`}>
                        {score?.total ?? "—"} / 30
                      </div>
                    </div>
                    <p className="idea-desc">{idea.description}</p>

                    {score && (
                      <div className="score-row">
                        {["innovation", "feasibility", "impact"].map(metric => (
                          <div key={metric} className="score-item">
                            <div className="score-label">{metric}</div>
                            <div className="score-value" style={{ color: getScoreColor(score[metric]) }}>
                              {score[metric]}
                            </div>
                            <div className="score-bar-bg">
                              <div
                                className="score-bar-fill"
                                style={{
                                  width: `${score[metric] * 10}%`,
                                  background: getScoreColor(score[metric]),
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {score?.reasoning && (
                      <div className="reasoning">💬 {score.reasoning}</div>
                    )}

                    {isBest && (
                      <div className="best-tag">✅ Selected as Best Idea</div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Stage 3 */}
            <div className="card section-enter" style={{ animationDelay: "0.1s" }}>
              <div className="stage-header">
                <span className="stage-num">Stage 3</span>
                <h2>Refined Idea</h2>
              </div>

              <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, color: "var(--text)", marginBottom: 10 }}>
                {result.refined_idea.title}
              </p>
              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.7, marginBottom: 24 }}>
                {result.refined_idea.description}
              </p>

              <div style={{ marginBottom: 20 }}>
                <div className="card-title" style={{ marginBottom: 14 }}>Key Features</div>
                <ul className="feature-list">
                  {result.refined_idea.key_features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </div>

              {result.refined_idea.improvements?.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div className="card-title" style={{ marginBottom: 14, color: "var(--accent3)" }}>🔧 Improvements</div>
                  <ul className="feature-list improvement-list">
                    {result.refined_idea.improvements.map((imp, i) => <li key={i}>{imp}</li>)}
                  </ul>
                </div>
              )}

              <div className="card-title" style={{ marginBottom: 12 }}>Tech Stack</div>
              <div className="tech-tags">
                {result.refined_idea.tech_stack.map((t, i) => (
                  <span key={i} className="tech-tag">{t}</span>
                ))}
              </div>
            </div>

            {/* Stage 4 */}
            <div className="card section-enter" style={{ animationDelay: "0.2s" }}>
              <div className="stage-header">
                <span className="stage-num">Stage 4</span>
                <h2>Build Plan</h2>
              </div>

              {result.build_plan.phases.map((p, i) => (
                <div key={i} className="phase-block" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="phase-line">
                    <div className="phase-dot" />
                    {i < result.build_plan.phases.length - 1 && <div className="phase-connector" />}
                  </div>
                  <div className="phase-content">
                    <div className="phase-title">{p.phase}</div>
                    <ul className="phase-tasks">
                      {p.tasks.map((t, j) => <li key={j}>{t}</li>)}
                    </ul>
                  </div>
                </div>
              ))}

              <div className="arch-box">
                <h4>🏗 Architecture</h4>
                <p style={{ marginBottom: 14 }}>{result.build_plan.architecture.data_flow}</p>
                <h4 style={{ marginBottom: 8 }}>API Endpoints</h4>
                <ul className="endpoint-list">
                  {result.build_plan.architecture.api_endpoints.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Stage 5 — Architecture Diagram */}
            {result.arch_diagram && (
              <div className="card section-enter" style={{ animationDelay: "0.3s" }}>
                <div className="stage-header">
                  <span className="stage-num">Stage 5</span>
                  <h2>System Architecture Diagram</h2>
                </div>
                <ArchDiagram
                  mermaidCode={result.arch_diagram.mermaid_code}
                  summary={result.arch_diagram.summary}
                />
              </div>
            )}

            {/* Stage 6 — Code Scaffold */}
            {result.code_scaffold && (
              <div className="code-card section-enter" style={{ animationDelay: "0.3s" }}>
                <div className="code-topbar">
                  <div className="code-dots">
                    <div className="code-dot code-dot-r" />
                    <div className="code-dot code-dot-y" />
                    <div className="code-dot code-dot-g" />
                  </div>
                  <div className="code-filename">scaffold.py / main.jsx</div>
                  <button className="copy-btn" onClick={handleCopy}>
                    {copied ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
                <div className="code-body">
                  <div style={{ color: "var(--muted)", fontSize: 11, fontFamily: "monospace", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="stage-num">Stage 6</span> Starter Code Scaffold
                  </div>
                  <pre>{result.code_scaffold}</pre>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
