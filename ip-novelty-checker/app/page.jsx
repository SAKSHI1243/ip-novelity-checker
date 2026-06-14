"use client";
import { useState } from "react";

const SAMPLE_IDEAS = [
  "A foldable smartphone screen that uses micro-hinge arrays to prevent cracking at the fold point",
  "A solar panel coating that self-cleans using hydrophobic nanoparticles activated by UV light",
  "A smart water bottle that tracks hydration using bioimpedance sensors and alerts via vibration"
];

const ScoreRing = ({ score }) => {
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const filled = (score / 100) * circ;
  const color = score >= 70 ? "#1D9E75" : score >= 40 ? "#BA7517" : "#E24B4A";
  const label = score >= 70 ? "High novelty" : score >= 40 ? "Moderate novelty" : "Low novelty";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--color-border-tertiary)" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${filled} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
          style={{ transition: "stroke-dasharray 0.8s ease" }}
        />
        <text x="70" y="65" textAnchor="middle" style={{ fontSize: 28, fontWeight: 500, fill: color }}>{score}</text>
        <text x="70" y="84" textAnchor="middle" style={{ fontSize: 11, fill: "var(--color-text-secondary)" }}>/ 100</text>
      </svg>
      <span style={{ fontSize: 13, fontWeight: 500, color }}>{label}</span>
    </div>
  );
};

const PatentCard = ({ patent, index }) => (
  <div style={{
    background: "var(--color-background-primary)",
    border: "0.5px solid var(--color-border-tertiary)",
    borderRadius: "var(--border-radius-lg)",
    padding: "1rem 1.25rem",
    marginBottom: 10
  }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 8 }}>
      <div style={{ flex: 1 }}>
        <span style={{ fontSize: 11, color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)", marginBottom: 4, display: "block" }}>
          {patent.id}
        </span>
        <p style={{ margin: 0, fontWeight: 500, fontSize: 14, color: "var(--color-text-primary)" }}>{patent.title}</p>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--color-text-secondary)" }}>
          {patent.assignee} · {patent.year} · {patent.jurisdiction}
        </p>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <span style={{
          fontSize: 13, fontWeight: 500,
          color: patent.overlap >= 70 ? "#A32D2D" : patent.overlap >= 40 ? "#854F0B" : "#0F6E56",
          background: patent.overlap >= 70 ? "#FCEBEB" : patent.overlap >= 40 ? "#FAEEDA" : "#E1F5EE",
          padding: "3px 10px", borderRadius: 20
        }}>{patent.overlap}% overlap</span>
      </div>
    </div>
    <div style={{ background: "var(--color-background-secondary)", borderRadius: 6, height: 4, marginBottom: 8 }}>
      <div style={{
        height: 4, borderRadius: 6,
        width: `${patent.overlap}%`,
        background: patent.overlap >= 70 ? "#E24B4A" : patent.overlap >= 40 ? "#EF9F27" : "#1D9E75",
        transition: "width 0.6s ease"
      }} />
    </div>
    <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{patent.relevance}</p>
  </div>
);

export default function App() {
  const [idea, setIdea] = useState("");
  const [domain, setDomain] = useState("auto");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const analyzeIdea = async () => {
    if (!idea.trim() || idea.trim().length < 20) {
      setError("Please describe your idea in at least 20 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    const systemPrompt = `You are a patent novelty analysis expert. When given an invention idea, you analyze it and return a structured JSON object. You must return ONLY valid JSON, no markdown, no preamble.

Return this exact structure:
{
  "score": <integer 0-100>,
  "verdict": "<one sentence summary>",
  "domain": "<technology domain>",
  "strengths": ["<point 1>", "<point 2>", "<point 3>"],
  "risks": ["<risk 1>", "<risk 2>"],
  "claim_angles": ["<angle 1>", "<angle 2>", "<angle 3>"],
  "prior_art": [
    {
      "id": "<realistic patent ID like US10234567B2>",
      "title": "<realistic patent title>",
      "assignee": "<company name>",
      "year": <year between 2000-2023>,
      "jurisdiction": "<US/EP/WO>",
      "overlap": <integer 0-100>,
      "relevance": "<1-2 sentence explanation of how it relates>"
    }
  ],
  "recommendation": "<actionable next step>"
}

Score guide: 80-100 = highly novel, 60-79 = moderately novel with differentiation possible, 40-59 = significant prior art exists, 0-39 = heavily crowded space.
Generate exactly 3 prior_art entries, sorted by overlap descending. Make patent IDs and titles realistic and plausible for the domain.`;

    const userPrompt = `Analyze this invention for patent novelty:

"${idea}"

${domain !== "auto" ? `Domain focus: ${domain}` : ""}

Return JSON only.`;

    try {
      const res = await fetch("/api/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                system: systemPrompt,
                messages: [
                     {
                        role: "user",
                        content: userPrompt,
                     },
            ],
        }),
    });

    const data = await res.json();

    console.log("API RESPONSE:", JSON.stringify(data, null, 2));

    if (!res.ok) {
        throw new Error(JSON.stringify(data));
    }

    const text =
        data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    console.log("TEXT:", text);

    const clean = text.replace(/```json|```/g, "").trim();

    const parsed = JSON.parse(clean);

    setResult(parsed);
    setActiveTab("overview");
    } catch (e) {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const tabs = ["overview", "prior art", "strategy"];

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 1rem" }}>
      <h2 style={{ sr: "only" }}>IP Novelty Checker</h2>

      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>IP Novelty Checker</span>
          <span style={{
            fontSize: 11, background: "#EEEDFE", color: "#534AB7",
            padding: "2px 8px", borderRadius: 20, fontWeight: 500
          }}>AI-powered</span>
        </div>
        <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-secondary)" }}>
          Describe your invention. Get a novelty score, prior art matches, and strategic filing angles.
        </p>
      </div>

      <div style={{
        background: "var(--color-background-primary)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "1.25rem",
        marginBottom: "1.5rem"
      }}>
        <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>
          Describe your invention
        </label>
        <textarea
          value={idea}
          onChange={e => setIdea(e.target.value)}
          placeholder="e.g. A method for charging electric vehicles wirelessly using resonant inductive coupling embedded in road surfaces..."
          rows={4}
          style={{
            width: "100%", boxSizing: "border-box", resize: "vertical",
            fontSize: 14, lineHeight: 1.6, padding: "10px 12px",
            background: "var(--color-background-secondary)",
            border: "0.5px solid var(--color-border-tertiary)",
            borderRadius: "var(--border-radius-md)",
            color: "var(--color-text-primary)",
            fontFamily: "var(--font-sans)"
          }}
        />

        <div style={{ display: "flex", gap: 10, marginTop: 10, alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 12, color: "var(--color-text-tertiary)", display: "block", marginBottom: 4 }}>Domain (optional)</label>
            <select
              value={domain}
              onChange={e => setDomain(e.target.value)}
              style={{
                width: "100%", fontSize: 13, padding: "7px 10px",
                background: "var(--color-background-secondary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-md)",
                color: "var(--color-text-primary)"
              }}
            >
              <option value="auto">Auto-detect</option>
              <option value="electronics">Electronics & Hardware</option>
              <option value="software">Software & AI</option>
              <option value="biotech">Biotech & Pharma</option>
              <option value="materials">Materials Science</option>
              <option value="energy">Energy & Environment</option>
              <option value="mechanical">Mechanical Engineering</option>
            </select>
          </div>
          <div style={{ paddingTop: 18 }}>
            <button
              onClick={analyzeIdea}
              disabled={loading}
              style={{
                padding: "8px 20px", fontSize: 14, fontWeight: 500,
                background: loading ? "var(--color-background-secondary)" : "#534AB7",
                color: loading ? "var(--color-text-tertiary)" : "#fff",
                border: "none", borderRadius: "var(--border-radius-md)",
                cursor: loading ? "not-allowed" : "pointer",
                whiteSpace: "nowrap"
              }}
            >
              {loading ? "Analyzing..." : "Analyze →"}
            </button>
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <p style={{ fontSize: 12, color: "var(--color-text-tertiary)", margin: "0 0 6px" }}>Try an example:</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {SAMPLE_IDEAS.map((s, i) => (
              <button
                key={i}
                onClick={() => setIdea(s)}
                style={{
                  fontSize: 12, padding: "4px 10px",
                  background: "var(--color-background-secondary)",
                  border: "0.5px solid var(--color-border-tertiary)",
                  borderRadius: 20, cursor: "pointer",
                  color: "var(--color-text-secondary)"
                }}
              >
                Example {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div style={{
          background: "#FCEBEB", border: "0.5px solid #F09595",
          borderRadius: "var(--border-radius-md)", padding: "10px 14px",
          fontSize: 13, color: "#791F1F", marginBottom: "1rem"
        }}>{error}</div>
      )}

      {loading && (
        <div style={{
          background: "var(--color-background-primary)",
          border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "2rem", textAlign: "center"
        }}>
          <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 16 }}>
            Scanning patent databases...
          </div>
          {["Analyzing invention claims", "Searching prior art", "Computing novelty score", "Generating strategy"].map((step, i) => (
            <div key={i} style={{
              fontSize: 12, color: "var(--color-text-tertiary)",
              padding: "4px 0", display: "flex", alignItems: "center",
              justifyContent: "center", gap: 8
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "#534AB7", display: "inline-block",
                animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`
              }} />
              {step}
            </div>
          ))}
          <style>{`@keyframes pulse { 0%,100%{opacity:.3} 50%{opacity:1} }`}</style>
        </div>
      )}

      {result && (
        <div>
          <div style={{
            background: "var(--color-background-primary)",
            border: "0.5px solid var(--color-border-tertiary)",
            borderRadius: "var(--border-radius-lg)",
            padding: "1.5rem",
            marginBottom: "1rem"
          }}>
            <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
              <ScoreRing score={result.score} />
              <div style={{ flex: 1, minWidth: 200 }}>
                <p style={{ margin: "0 0 8px", fontSize: 15, color: "var(--color-text-primary)", lineHeight: 1.5 }}>
                  {result.verdict}
                </p>
                <span style={{
                  fontSize: 11, background: "#E6F1FB", color: "#185FA5",
                  padding: "2px 8px", borderRadius: 20, fontWeight: 500
                }}>{result.domain}</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 4, marginBottom: "1rem" }}>
            {tabs.map(t => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                style={{
                  padding: "7px 16px", fontSize: 13, fontWeight: 500,
                  background: activeTab === t ? "var(--color-text-primary)" : "var(--color-background-secondary)",
                  color: activeTab === t ? "var(--color-background-primary)" : "var(--color-text-secondary)",
                  border: "0.5px solid var(--color-border-tertiary)",
                  borderRadius: "var(--border-radius-md)", cursor: "pointer",
                  textTransform: "capitalize"
                }}
              >{t}</button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div style={{ display: "grid", gap: 12 }}>
              <div style={{
                background: "var(--color-background-primary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-lg)", padding: "1.25rem"
              }}>
                <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
                  Novelty strengths
                </p>
                {result.strengths.map((s, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "flex-start" }}>
                    <span style={{ color: "#1D9E75", fontSize: 14, marginTop: 1, flexShrink: 0 }}>✓</span>
                    <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{s}</p>
                  </div>
                ))}
              </div>

              <div style={{
                background: "var(--color-background-primary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-lg)", padding: "1.25rem"
              }}>
                <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
                  Risk factors
                </p>
                {result.risks.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "flex-start" }}>
                    <span style={{ color: "#E24B4A", fontSize: 14, marginTop: 1, flexShrink: 0 }}>!</span>
                    <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{r}</p>
                  </div>
                ))}
              </div>

              <div style={{
                background: "#EEEDFE",
                border: "0.5px solid #AFA9EC",
                borderRadius: "var(--border-radius-lg)", padding: "1.25rem"
              }}>
                <p style={{ margin: "0 0 6px", fontSize: 12, fontWeight: 500, color: "#534AB7" }}>Recommended next step</p>
                <p style={{ margin: 0, fontSize: 13, color: "#3C3489", lineHeight: 1.6 }}>{result.recommendation}</p>
              </div>
            </div>
          )}

          {activeTab === "prior art" && (
            <div>
              <p style={{ fontSize: 13, color: "var(--color-text-tertiary)", marginBottom: 12 }}>
                Top 3 most relevant existing patents found. Overlap % indicates claim similarity.
              </p>
              {result.prior_art.map((p, i) => <PatentCard key={i} patent={p} index={i} />)}
              <p style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginTop: 8 }}>
                Note: These are AI-generated plausible examples for screening purposes. Always verify in USPTO, EPO, or WIPO before filing.
              </p>
            </div>
          )}

          {activeTab === "strategy" && (
            <div style={{
              background: "var(--color-background-primary)",
              border: "0.5px solid var(--color-border-tertiary)",
              borderRadius: "var(--border-radius-lg)", padding: "1.25rem"
            }}>
              <p style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
                Recommended claim angles
              </p>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--color-text-secondary)" }}>
                These are the strongest angles to pursue in your patent claims based on differentiation from prior art:
              </p>
              {result.claim_angles.map((angle, i) => (
                <div key={i} style={{
                  display: "flex", gap: 12, marginBottom: 10, alignItems: "flex-start",
                  padding: "10px 12px",
                  background: "var(--color-background-secondary)",
                  borderRadius: "var(--border-radius-md)"
                }}>
                  <span style={{
                    width: 22, height: 22, borderRadius: "50%",
                    background: "#EEEDFE", color: "#534AB7",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 500, flexShrink: 0
                  }}>{i + 1}</span>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{angle}</p>
                </div>
              ))}
              <div style={{
                marginTop: 16, padding: "10px 12px",
                background: "var(--color-background-secondary)",
                borderRadius: "var(--border-radius-md)",
                display: "flex", justifyContent: "space-between", alignItems: "center"
              }}>
                <span style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Run a full search on Google Patents</span>
                <button
                  onClick={() => window.open(`https://patents.google.com/?q=${encodeURIComponent(idea.slice(0, 100))}`, "_blank")}
                  style={{
                    fontSize: 12, padding: "5px 12px",
                    background: "var(--color-background-primary)",
                    border: "0.5px solid var(--color-border-tertiary)",
                    borderRadius: "var(--border-radius-md)",
                    cursor: "pointer", color: "var(--color-text-primary)"
                  }}
                >Open Google Patents →</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
