import { useEffect, useRef, useState } from "react";

function sanitizeMermaid(raw) {
  let lines = raw.split("\n").map(l => l.trimEnd());

  // STEP 0: Normalize arrow variants to -->
  lines = lines.map(line => {
    line = line.replace(/[→➜➝⟶]/g, "-->");
    line = line.replace(/[—–]-*>/g, "-->");
    line = line.replace(/==>/g, "-->");
    line = line.replace(/-\.+->/g, "-->");
    line = line.replace(/-{3,}>/g, "-->");
    line = line.replace(/-->{2,}/g, "-->");
    // single dash arrow: A -> B  (not inside quotes, not already -->)
    line = line.replace(/^(\s*\w+)\s*(?<!-)->(?!>)\s*/g, "$1 --> ");
    return line;
  });

  // STEP 1: Wrap unquoted node labels: NODE[Label] -> NODE["Label"]
  lines = lines.map(line =>
    line.replace(/(\w+)\[(?!")([^\]]+)\]/g, (_, id, label) =>
      `${id}["${label.replace(/"/g, "'")}"]`
    )
  );

  // STEP 2: Separate node declarations, edges, and structure lines
  const structureLines = [];  // flowchart TD, subgraph, end
  const nodeLines = [];       // NODE["label"] declarations
  const edgeLines = [];       // A --> B lines
  const edgePattern = /^\s*\w+\s*-->(?:\|[^|]*\|)?\s*\w+/;
  const nodePattern = /^\s*\w+\["/;
  const subgraphPattern = /^\s*subgraph\s/;

  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith("flowchart") || t.startsWith("graph")) {
      structureLines.push(line);
    } else if (t === "end") {
      structureLines.push(line);
    } else if (subgraphPattern.test(line)) {
      structureLines.push(line);
    } else if (edgePattern.test(line)) {
      edgeLines.push(line.trim());
    } else if (nodePattern.test(line)) {
      nodeLines.push(line);
    } else {
      // anything else (bare node IDs, direction, etc.) keep in structure
      structureLines.push(line);
    }
  }

  // STEP 3: Rebuild — structure with node declarations inside subgraphs,
  // then all edges appended at the end (outside all subgraphs)
  // First, figure out which nodes belong to which subgraph
  const rebuilt = [];
  let inSubgraph = false;

  for (const line of structureLines) {
    const t = line.trim();
    rebuilt.push(line);
    if (subgraphPattern.test(line)) {
      inSubgraph = true;
      // inject node declarations for nodes first mentioned in this subgraph
      // (they're already in structureLines as bare lines if not caught by nodePattern)
    }
    if (t === "end") inSubgraph = false;
  }

  // Simpler rebuild: just put all node lines before the first edge,
  // interleaved with their subgraph context. 
  // Actually the cleanest approach: reconstruct subgraphs with only node declarations,
  // then dump all edges after.

  // Parse subgraph blocks from structureLines
  const blocks = [];      // [{type:'header'|'subgraph'|'end', line, children:[]}]
  let currentSg = null;

  for (const line of structureLines) {
    const t = line.trim();
    if (t.startsWith("flowchart") || t.startsWith("graph")) {
      blocks.push({ type: "header", line });
    } else if (subgraphPattern.test(line)) {
      currentSg = { type: "subgraph", line, nodes: [] };
      blocks.push(currentSg);
    } else if (t === "end") {
      currentSg = null;
      blocks.push({ type: "end", line });
    } else if (nodePattern.test(line) || /^\s*\w+$/.test(line)) {
      if (currentSg) currentSg.nodes.push(line);
      else blocks.push({ type: "node", line });
    }
  }

  // Also assign nodeLines to their subgraphs by checking which subgraph
  // the node appears in based on original structure
  // (nodeLines were pulled out of structureLines so re-insert them)
  // Rebuild: header, then each subgraph block with its nodes + pulled-out nodeLines, then end, then edges

  // Track which nodeLines we've placed
  const placedNodes = new Set();

  // Figure out subgraph membership from original lines
  const sgMembership = {}; // nodeId -> subgraphLine
  let activeSg = null;
  for (const line of lines) {
    const t = line.trim();
    if (subgraphPattern.test(t)) { activeSg = line.trim(); continue; }
    if (t === "end") { activeSg = null; continue; }
    const nm = t.match(/^(\w+)\["/);
    if (nm && activeSg) sgMembership[nm[1]] = activeSg;
  }

  // Rebuild final output
  const out = [];
  // Header
  const header = blocks.find(b => b.type === "header");
  if (header) out.push(header.line);
  else out.push("flowchart TD");
  out.push("");

  // Subgraph blocks
  const sgBlocks = blocks.filter(b => b.type === "subgraph");
  for (const sg of sgBlocks) {
    out.push(sg.line);  // subgraph LABEL["Title"]
    // Add node declarations that belong here
    for (const nl of nodeLines) {
      const nm = nl.trim().match(/^(\w+)\["/);
      if (nm && sgMembership[nm[1]] === sg.line.trim() && !placedNodes.has(nm[1])) {
        out.push(nl);
        placedNodes.add(nm[1]);
      }
    }
    // Add nodes that were already inside the subgraph block
    for (const n of sg.nodes) out.push(n);
    out.push("  end");
    out.push("");
  }

  // Any unplaced node declarations (outside subgraphs)
  for (const nl of nodeLines) {
    const nm = nl.trim().match(/^(\w+)\["/);
    if (nm && !placedNodes.has(nm[1])) {
      out.push(nl);
      placedNodes.add(nm[1]);
    }
  }

  // STEP 4: Append all edges (deduped, no self-loops)
  out.push("");
  const seenEdges = new Set();
  for (const edge of edgeLines) {
    if (seenEdges.has(edge)) continue;
    seenEdges.add(edge);
    // Remove self-loops
    const m = edge.match(/^(\w+)\s*-->(?:\|[^|]*\|)?\s*(\w+)/);
    if (m && m[1] === m[2]) continue;
    // Remove LLM->LLM style loops (A4->LLM->A4)
    out.push("  " + edge);
  }

  return out.join("\n");
}

export default function ArchDiagram({ mermaidCode, summary }) {
  const ref = useRef(null);
  const [error, setError] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [cleanCode, setCleanCode] = useState("");

  useEffect(() => {
    if (!mermaidCode || !ref.current) return;
    setLoaded(false);
    setError(null);

    const render = async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          securityLevel: "loose",
          themeVariables: {
            background: "#0d1320",
            primaryColor: "#1a2748",
            primaryTextColor: "#e2e8f0",
            primaryBorderColor: "#63b3ed",
            lineColor: "#63b3ed",
            secondaryColor: "#111827",
            tertiaryColor: "#0d1320",
            edgeLabelBackground: "#111827",
            clusterBkg: "#111827",
            clusterBorder: "rgba(99,179,237,0.3)",
            fontSize: "13px",
            fontFamily: "'DM Sans', sans-serif",
          },
          flowchart: { curve: "basis", padding: 20, htmlLabels: true },
        });

        const clean = sanitizeMermaid(mermaidCode);
        setCleanCode(clean);

        const id = "arch-" + Math.random().toString(36).slice(2);
        const { svg } = await mermaid.render(id, clean);
        if (ref.current) {
          ref.current.innerHTML = svg;
          const svgEl = ref.current.querySelector("svg");
          if (svgEl) {
            svgEl.style.width = "100%";
            svgEl.style.height = "auto";
            svgEl.removeAttribute("width");
          }
          setLoaded(true);
        }
      } catch (err) {
        console.error("Mermaid render error:", err);
        setError(err.message || "Could not render diagram.");
      }
    };

    render();
  }, [mermaidCode]);

  return (
    <div style={{ marginTop: 8 }}>
      {summary && (
        <p style={{
          fontSize: 13, color: "var(--muted)", fontStyle: "italic",
          marginBottom: 20, lineHeight: 1.6,
          padding: "10px 14px", borderLeft: "2px solid var(--border)",
        }}>
          {summary}
        </p>
      )}

      <div style={{
        background: "#080c14",
        border: "1px solid rgba(99,179,237,0.12)",
        borderRadius: 16, padding: 24,
        overflowX: "auto", minHeight: 200, position: "relative",
      }}>
        {!loaded && !error && (
          <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, padding: "40px 0" }}>
            <div style={{
              width: 32, height: 32,
              border: "2px solid var(--border)", borderTopColor: "var(--accent)",
              borderRadius: "50%", animation: "spin 0.8s linear infinite",
              margin: "0 auto 12px",
            }} />
            Rendering architecture diagram…
          </div>
        )}

        <div ref={ref} style={{ opacity: loaded ? 1 : 0, transition: "opacity 0.4s ease" }} />

        {error && (
          <div>
            <div style={{
              display: "flex", alignItems: "center", gap: 8, marginBottom: 16,
              padding: "10px 14px",
              background: "rgba(252,129,129,0.07)",
              border: "1px solid rgba(252,129,129,0.2)", borderRadius: 8,
            }}>
              <span>⚠️</span>
              <span style={{ fontSize: 13, color: "#fc8181" }}>
                Diagram render failed. Preview at{" "}
                <a href="https://mermaid.live" target="_blank" rel="noreferrer"
                  style={{ color: "var(--accent)" }}>mermaid.live</a>
              </span>
            </div>
            <div style={{
              background: "#0a0e1a", border: "1px solid rgba(99,179,237,0.1)",
              borderRadius: 10, padding: 20,
            }}>
              <pre style={{
                fontFamily: "monospace", fontSize: 12, color: "#a8d8a8",
                lineHeight: 1.75, whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0,
              }}>{cleanCode || mermaidCode}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
