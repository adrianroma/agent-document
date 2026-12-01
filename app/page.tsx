"use client";

import Link from "next/link";
import { ChangeEvent, useMemo, useState } from "react";
import { LanguageToggle, TranslationKey, useLanguage } from "./i18n";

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

const topicMatchers: { key: TranslationKey; pattern: RegExp }[] = [
  { key: "tagApi", pattern: /\bapi\b/i },
  { key: "tagAuthentication", pattern: /\bauth(?:entication|orization)?\b|oauth|autenticaci[oó]n|autorizaci[oó]n/i },
  { key: "tagDatabase", pattern: /\bdatabase\b|\bsql\b|\bpostgres(?:ql)?\b|\bdynamodb\b|base de datos/i },
  { key: "tagDocumentation", pattern: /\bdocumentation\b|\breadme\b|\bdocs?\b|documentaci[oó]n/i },
  { key: "tagTesting", pattern: /\btests?\b|\btesting\b|\bjest\b|\bvitest\b|pruebas/i },
  { key: "tagAws", pattern: /\baws\b|\bamazon web services\b/i },
  { key: "tagVercel", pattern: /\bvercel\b/i },
  { key: "tagReact", pattern: /\breact\b/i },
  { key: "tagNextjs", pattern: /\bnext\.?js\b/i },
];

function classifyFile(fileName: string): string {
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (["js", "jsx", "ts", "tsx", "py", "java", "go", "rs", "cs", "html", "css"].includes(extension ?? "")) {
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

function translateClassification(value: string, t: (key: TranslationKey) => string): string {
  const keys: Record<string, TranslationKey> = {
    "Source code": "sourceCode",
    "Structured data": "structuredData",
    "Text document": "textDocument",
    "General document": "generalDocument",
    "Mixed documents": "mixedDocuments",
  };
  return keys[value] ? t(keys[value]) : value;
}

function getClassificationSummary(value: string, t: (key: TranslationKey) => string): string {
  const keys: Record<string, TranslationKey> = {
    "Source code": "codeSummary",
    "Structured data": "dataSummary",
    "Text document": "textSummary",
    "General document": "generalSummary",
  };
  return keys[value] ? t(keys[value]) : t("generalSummary");
}

export default function HomePage() {
  const { t } = useLanguage();
  const [left, setLeft] = useState<SelectedFile | null>(null);
  const [right, setRight] = useState<SelectedFile | null>(null);
  const [error, setError] = useState("");
  const [singleDocument, setSingleDocument] = useState<SelectedFile | null>(null);
  const [singleDocumentError, setSingleDocumentError] = useState("");

  const classificationOptions = useMemo(
    () => [...new Set([left && classifyFile(left.name), right && classifyFile(right.name)].filter(Boolean))] as string[],
    [left, right],
  );
  const [classification, setClassification] = useState("");

  async function loadSingleDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSingleDocumentError("");

    if (file.size > MAX_FILE_SIZE) {
      setSingleDocumentError(t("fileTooLarge"));
      event.target.value = "";
      return;
    }

    try {
      setSingleDocument({
        name: file.name,
        content: await file.text(),
        size: file.size,
      });
    } catch {
      setSingleDocumentError(t("readFileError", { name: file.name }));
      event.target.value = "";
    }
  }

  async function loadFile(
    event: ChangeEvent<HTMLInputElement>,
    side: "left" | "right",
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");

    if (file.size > MAX_FILE_SIZE) {
      setError(t("fileTooLarge"));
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
      setError(t("readFileError", { name: file.name }));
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
      setError(t("filePreparationError"));
    }
  }

  function updateClassification(value: string) {
    setClassification(value);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label={t("homeAria")}>
          <span className="brand-mark">D</span>
          <span>document desk</span>
        </Link>
        <nav className="topnav" aria-label={t("mainNavigation")}>
          <span className="nav-current">{t("workspace")}</span>
          <Link className="nav-link" href="/login">{t("signIn")}</Link>
          <LanguageToggle />
        </nav>
      </header>

      <section className="hero">
        <p className="eyebrow"><span className="status-dot" /> {t("heroEyebrow")}</p>
        <h1>{t("heroTitleFirst")}<br /><span>{t("heroTitleSecond")}</span></h1>
        <p className="hero-copy">{t("heroDescription")}</p>
      </section>

      <section className="workspace-card" aria-labelledby="upload-title">
        <div className="card-heading">
          <div>
            <p className="step-label">{t("loadFiles")}</p>
            <h2 id="upload-title">{t("chooseDocuments")}</h2>
          </div>
          <span className="file-limit">{t("fileLimit")}</span>
        </div>

        <div className="upload-grid">
          <FilePicker
            number="A"
            title={t("originalDocument")}
            file={left}
            onChange={(event) => void loadFile(event, "left")}
          />
          <FilePicker
            number="B"
            title={t("updatedDocument")}
            file={right}
            onChange={(event) => void loadFile(event, "right")}
          />
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}

        {left && right && (
          <div className="classification-panel">
            <div className="classification-copy">
              <span className="step-label">02 / {t("classification")}</span>
              <strong>{t("filesReady")}</strong>
              <span>{t("suggestedClassification")}</span>
            </div>
            <label className="select-wrap">
              <span className="sr-only">{t("documentClassification")}</span>
              <select value={classification} onChange={(event) => updateClassification(event.target.value)}>
                <option value="">
                  {translateClassification(classifyFile(left.name) === classifyFile(right.name)
                    ? classifyFile(left.name)
                    : "Mixed documents", t)}
                </option>
                {classificationOptions
                  .filter((option) => option !== (classifyFile(left.name) === classifyFile(right.name)
                    ? classifyFile(left.name)
                    : "Mixed documents"))
                  .map((option) => <option key={option} value={option}>{translateClassification(option, t)}</option>)}
                <option value="Mixed documents">{t("mixedDocuments")}</option>
              </select>
            </label>
          </div>
        )}

        <div className="card-footer">
          <span className="privacy-note"><span className="lock-icon">⌑</span> {t("localFiles")}</span>
          <button className="button button-primary" type="button" disabled={!left || !right} onClick={continueToDashboard}>
            {t("continueDashboard")} <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <section className="single-document-card" aria-labelledby="single-document-title">
        <div className="single-document-heading">
          <p className="step-label">{t("singleDocumentEyebrow")}</p>
          <h2 id="single-document-title">{t("singleDocumentTitle")}</h2>
          <p>{t("singleDocumentDescription")}</p>
        </div>

        <label className={`single-document-picker${singleDocument ? " has-file" : ""}`}>
          <input
            type="file"
            accept=".txt,.md,.mdx,.json,.yaml,.yml,.xml,.csv,.js,.jsx,.ts,.tsx,.py,.java,.go,.rs,.cs,.html,.css"
            onChange={(event) => void loadSingleDocument(event)}
            aria-label={t("singleDocumentLabel")}
          />
          <span className="single-picker-icon">↑</span>
          <span className="single-picker-copy">
            {singleDocument ? (
              <>
                <strong>{singleDocument.name}</strong>
                <small>{formatBytes(singleDocument.size)} · {translateClassification(classifyFile(singleDocument.name), t)}</small>
              </>
            ) : (
              <>
                <strong>{t("chooseFile")}</strong>
                <small>{t("singleDocumentLabel")} · {t("fileLimit")}</small>
              </>
            )}
          </span>
          <span className="replace-label">{singleDocument ? t("replace") : t("fromDevice")}</span>
        </label>

        {singleDocumentError && <p className="error-message" role="alert">{singleDocumentError}</p>}

        {singleDocument && (
          <div className="single-document-results" aria-live="polite">
            <div className="single-summary">
              <span className="step-label">{t("fileTypeSummary")}</span>
              <strong>{translateClassification(classifyFile(singleDocument.name), t)}</strong>
              <p>{getClassificationSummary(classifyFile(singleDocument.name), t)}</p>
            </div>
            <div className="single-tags">
              <span className="step-label">{t("associatedTags")}</span>
              <p>{t("suggestedFromContent")}</p>
              <div className="tag-list">
                <span className="document-tag">{translateClassification(classifyFile(singleDocument.name), t)}</span>
                <span className="document-tag">{`.${singleDocument.name.split(".").pop()?.toUpperCase() ?? "FILE"}`}</span>
                {topicMatchers
                  .filter(({ pattern }) => pattern.test(`${singleDocument.name}\n${singleDocument.content}`))
                  .slice(0, 3)
                  .map(({ key }) => <span className="document-tag" key={key}>{t(key)}</span>)}
              </div>
              {!topicMatchers.some(({ pattern }) => pattern.test(`${singleDocument.name}\n${singleDocument.content}`)) && (
                <span className="tag-hint">{t("noTopicTags")}</span>
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="page-footer">
        <span>DOCUMENT DESK <span className="footer-divider">/</span> {t("privateByDesign")}</span>
        <span>{t("noUploads")}</span>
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
  const { t } = useLanguage();
  return (
    <label className={`upload-box${file ? " has-file" : ""}`}>
      <input type="file" accept=".txt,.md,.mdx,.json,.yaml,.yml,.xml,.csv,.js,.jsx,.ts,.tsx,.py,.java,.go,.rs,.cs,.html,.css" onChange={onChange} />
      <span className="upload-topline">
        <span className="file-index">{number}</span>
        <span className="upload-title">{title}</span>
        {file && <span className="ready-badge">{t("ready")}</span>}
      </span>
      {file ? (
        <span className="selected-file">
          <span className="file-icon">▤</span>
          <span className="file-details">
            <strong>{file.name}</strong>
            <small>{formatBytes(file.size)} · {translateClassification(classifyFile(file.name), t)}</small>
          </span>
          <span className="replace-label">{t("replace")}</span>
        </span>
      ) : (
        <span className="drop-prompt">
          <span className="upload-icon">↑</span>
          <span><strong>{t("chooseFile")}</strong> {t("fromDevice")}</span>
        </span>
      )}
    </label>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}
