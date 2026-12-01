"use client";

import Link from "next/link";
import { ChangeEvent, useMemo, useState } from "react";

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

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const FILES_STORAGE_KEY = "document-desk-comparison";

function classifyFile(fileName: string): string {
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (["js", "jsx", "ts", "tsx", "py", "java", "go", "rs", "cs"].includes(extension ?? "")) {
    return "Source code";
  }
  if (["json", "yaml", "yml", "xml", "csv"].includes(extension ?? "")) {
    return "Structured data";
  }
  if (["md", "mdx", "txt", "rst"].includes(extension ?? "")) {
    return "Text document";
  }
  return "General document";
}

export default function HomePage() {
  const [left, setLeft] = useState<SelectedFile | null>(null);
  const [right, setRight] = useState<SelectedFile | null>(null);
  const [error, setError] = useState("");

  const classificationOptions = useMemo(
    () => [...new Set([left && classifyFile(left.name), right && classifyFile(right.name)].filter(Boolean))] as string[],
    [left, right],
  );
  const [classification, setClassification] = useState("");

  async function loadFile(
    event: ChangeEvent<HTMLInputElement>,
    side: "left" | "right",
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");

    if (file.size > MAX_FILE_SIZE) {
      setError("Each file must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }

    try {
      const selected: SelectedFile = {
        name: file.name,
        content: await file.text(),
        size: file.size,
      };
      if (side === "left") setLeft(selected);
      else setRight(selected);
    } catch {
      setError(`Could not read ${file.name}. Please try another file.`);
      event.target.value = "";
    }
  }

  function continueToDashboard() {
    if (!left || !right) return;
    const selectedClassification =
      classification ||
      (classifyFile(left.name) === classifyFile(right.name)
        ? classifyFile(left.name)
        : "Mixed documents");
    const comparison: StoredComparison = { left, right, classification: selectedClassification };
    try {
      sessionStorage.setItem(FILES_STORAGE_KEY, JSON.stringify(comparison));
      window.location.assign("/dashboard");
    } catch {
      setError("Your files could not be prepared for the dashboard. Try smaller files.");
    }
  }

  function updateClassification(value: string) {
    setClassification(value);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Document Desk home">
          <span className="brand-mark">D</span>
          <span>document desk</span>
        </Link>
        <nav className="topnav" aria-label="Main navigation">
          <span className="nav-current">Workspace</span>
          <Link className="nav-link" href="/login">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <p className="eyebrow"><span className="status-dot" /> YOUR DOCUMENT WORKSPACE</p>
        <h1>Bring two documents.<br /><span>Find what changed.</span></h1>
        <p className="hero-copy">
          Load a pair of files to classify them and review their differences side by side.
          Your documents stay in this browser session.
        </p>
      </section>

      <section className="workspace-card" aria-labelledby="upload-title">
        <div className="card-heading">
          <div>
            <p className="step-label">01 / LOAD YOUR FILES</p>
            <h2 id="upload-title">Choose two documents</h2>
          </div>
          <span className="file-limit">TEXT-READABLE · UP TO 2 MB EACH</span>
        </div>

        <div className="upload-grid">
          <FilePicker
            number="A"
            title="Original document"
            file={left}
            onChange={(event) => void loadFile(event, "left")}
          />
          <FilePicker
            number="B"
            title="Updated document"
            file={right}
            onChange={(event) => void loadFile(event, "right")}
          />
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}

        {left && right && (
          <div className="classification-panel">
            <div className="classification-copy">
              <span className="step-label">02 / CLASSIFICATION</span>
              <strong>Files are ready to review</strong>
              <span>Suggested from the file types you loaded.</span>
            </div>
            <label className="select-wrap">
              <span className="sr-only">Document classification</span>
              <select value={classification} onChange={(event) => updateClassification(event.target.value)}>
                <option value="">
                  {classifyFile(left.name) === classifyFile(right.name)
                    ? classifyFile(left.name)
                    : "Mixed documents"}
                </option>
                {classificationOptions
                  .filter((option) => option !== (classifyFile(left.name) === classifyFile(right.name)
                    ? classifyFile(left.name)
                    : "Mixed documents"))
                  .map((option) => <option key={option} value={option}>{option}</option>)}
                <option value="Mixed documents">Mixed documents</option>
              </select>
            </label>
          </div>
        )}

        <div className="card-footer">
          <span className="privacy-note"><span className="lock-icon">⌑</span> Files are processed locally in your browser</span>
          <button className="button button-primary" type="button" disabled={!left || !right} onClick={continueToDashboard}>
            Continue to dashboard <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <footer className="page-footer">
        <span>DOCUMENT DESK <span className="footer-divider">/</span> PRIVATE BY DESIGN</span>
        <span>NO FILES ARE UPLOADED TO A SERVER</span>
      </footer>
    </main>
  );
}

function FilePicker({
  number,
  title,
  file,
  onChange,
}: {
  number: string;
  title: string;
  file: SelectedFile | null;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className={`upload-box${file ? " has-file" : ""}`}>
      <input type="file" accept=".txt,.md,.mdx,.json,.yaml,.yml,.xml,.csv,.js,.jsx,.ts,.tsx,.py,.java,.go,.rs,.cs,.html,.css" onChange={onChange} />
      <span className="upload-topline">
        <span className="file-index">{number}</span>
        <span className="upload-title">{title}</span>
        {file && <span className="ready-badge">READY</span>}
      </span>
      {file ? (
        <span className="selected-file">
          <span className="file-icon">▤</span>
          <span className="file-details">
            <strong>{file.name}</strong>
            <small>{formatBytes(file.size)} · {classifyFile(file.name)}</small>
          </span>
          <span className="replace-label">REPLACE</span>
        </span>
      ) : (
        <span className="drop-prompt">
          <span className="upload-icon">↑</span>
          <span><strong>Choose a file</strong> from your device</span>
        </span>
      )}
    </label>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}
