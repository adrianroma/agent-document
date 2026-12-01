"use client";

import Link from "next/link";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { diffLines } from "diff";

type SelectedFile = {
  name: string;
  content: string;
  size: number;
};

type StoredComparison = {
  left: SelectedFile;
  right: SelectedFile;
  classification: string;
};

type ViewMode = "simple" | "diff";
const FILES_STORAGE_KEY = "document-desk-comparison";

export default function Dashboard() {
  const [comparison, setComparison] = useState<StoredComparison | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("simple");
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    const stored = sessionStorage.getItem(FILES_STORAGE_KEY);
    if (!stored) return;
    try {
      const parsed: unknown = JSON.parse(stored);
      if (isStoredComparison(parsed)) setComparison(parsed);
    } catch {
      setComparison(null);
    }
  }, []);

  const changes = useMemo(
    () => comparison ? diffLines(comparison.left.content, comparison.right.content) : [],
    [comparison],
  );
  const addedLines = changes.reduce(
    (total, part) => total + (part.added ? countLines(part.value) : 0),
    0,
  );
  const removedLines = changes.reduce(
    (total, part) => total + (part.removed ? countLines(part.value) : 0),
    0,
  );

  async function logout() {
    try {
      const response = await fetch("/api/logout", { method: "POST" });
      if (!response.ok) {
        setLogoutError("Could not sign out. Please try again.");
        return;
      }
      window.location.assign("/login");
    } catch {
      setLogoutError("Could not reach the sign-out service. Please try again.");
    }
  }

  function changeView(event: ChangeEvent<HTMLSelectElement>) {
    setViewMode(event.target.value as ViewMode);
  }

  return (
    <main className="dashboard-shell">
      <header className="topbar dashboard-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">D</span>
          <span>document desk</span>
        </Link>
        <nav className="topnav" aria-label="Dashboard navigation">
          <Link className="nav-link" href="/">Workspace</Link>
          <button className="nav-link nav-button" type="button" onClick={() => void logout()}>Sign out</button>
        </nav>
      </header>

      <section className="dashboard-heading">
        <div>
          <p className="eyebrow"><span className="status-dot" /> DOCUMENT REVIEW</p>
          <h1>Your dashboard<span>.</span></h1>
          <p>Review the loaded documents and choose how to see their differences.</p>
        </div>
        {comparison && (
          <label className="view-select">
            <span>VIEW MODE</span>
            <select value={viewMode} onChange={changeView}>
              <option value="simple">Simple comparison</option>
              <option value="diff">Git-style diff</option>
            </select>
          </label>
        )}
      </section>

      {logoutError && <p className="error-message" role="alert">{logoutError}</p>}

      {!comparison ? (
        <section className="empty-state">
          <span className="empty-icon">▤</span>
          <h2>No documents loaded yet</h2>
          <p>Choose two files in your workspace to start a comparison.</p>
          <Link className="button button-primary" href="/">Load documents <span aria-hidden="true">→</span></Link>
        </section>
      ) : (
        <>
          <section className="summary-strip" aria-label="Comparison summary">
            <div className="summary-item">
              <span className="summary-icon">⌘</span>
              <span><small>CLASSIFICATION</small><strong>{comparison.classification}</strong></span>
            </div>
            <div className="summary-item">
              <span className="summary-icon">≋</span>
              <span><small>CHANGES</small><strong><span className="added-count">+{addedLines}</span> / <span className="removed-count">−{removedLines}</span> lines</strong></span>
            </div>
            <div className="summary-item">
              <span className="summary-icon">◷</span>
              <span><small>PROCESSING</small><strong>Local session</strong></span>
            </div>
          </section>

          <section className="comparison-card">
            <div className="comparison-header">
              <div>
                <p className="step-label">DOCUMENT COMPARISON</p>
                <h2>{viewMode === "simple" ? "Side-by-side view" : "Change review"}</h2>
              </div>
              <span className="diff-engine">POWERED BY DIFF</span>
            </div>
            {viewMode === "simple" ? (
              <div className="simple-grid">
                <DocumentPanel label="ORIGINAL" file={comparison.left} />
                <DocumentPanel label="UPDATED" file={comparison.right} />
              </div>
            ) : (
              <div className="diff-panel" aria-label="Git-style line differences">
                <div className="diff-file-header">
                  <span><i className="diff-dot original-dot" /> {comparison.left.name}</span>
                  <span><i className="diff-dot updated-dot" /> {comparison.right.name}</span>
                </div>
                {changes.length === 0 ? (
                  <div className="no-changes">The documents are identical.</div>
                ) : (
                  <pre className="diff-content">{changes.map((part, index) => {
                    const lines = part.value.split("\n");
                    if (lines[lines.length - 1] === "") lines.pop();
                    const prefix = part.added ? "+" : part.removed ? "−" : " ";
                    const lineClass = part.added ? "diff-added" : part.removed ? "diff-removed" : "diff-unchanged";
                    return lines.map((line, lineIndex) => (
                      <span className={lineClass} key={`${index}-${lineIndex}`}>
                        <span className="diff-prefix">{prefix}</span>{line || " "}
                      </span>
                    ));
                  })}</pre>
                )}
              </div>
            )}
          </section>
          <p className="dashboard-note"><span className="lock-icon">⌑</span> Comparison runs in your browser. Your file contents are not uploaded.</p>
        </>
      )}

      <footer className="page-footer dashboard-footer">
        <span>DOCUMENT DESK <span className="footer-divider">/</span> PRIVATE BY DESIGN</span>
        <Link href="/">← Back to workspace</Link>
      </footer>
    </main>
  );
}

function DocumentPanel({ label, file }: { label: string; file: SelectedFile }) {
  return (
    <article className="document-panel">
      <div className="document-panel-header">
        <span className="document-label">{label}</span>
        <span className="document-name">{file.name}</span>
      </div>
      <pre className="document-content">{file.content || "(empty file)"}</pre>
    </article>
  );
}

function countLines(value: string): number {
  const lines = value.split("\n");
  return lines[lines.length - 1] === "" ? lines.length - 1 : lines.length;
}

function isStoredComparison(value: unknown): value is StoredComparison {
  if (typeof value !== "object" || value === null || !("left" in value) || !("right" in value) || !("classification" in value)) {
    return false;
  }
  return isSelectedFile(value.left) && isSelectedFile(value.right) && typeof value.classification === "string";
}

function isSelectedFile(value: unknown): value is SelectedFile {
  return typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof value.name === "string" &&
    "content" in value &&
    typeof value.content === "string" &&
    "size" in value &&
    typeof value.size === "number";
}
