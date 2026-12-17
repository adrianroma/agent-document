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

type DocumentType = "factura" | "curp" | "comprobante_domicilio";

type ClassificationResult = {
  documentType: DocumentType;
  confidence: "high" | "medium" | "low";
  summary: string;
  signals: string[];
};

type SingleDocument = SelectedFile & {
  mimeType: string;
  dataUrl?: string;
};

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const FILES_STORAGE_KEY = "document-desk-comparison";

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

export default function HomePage() {
  const { t } = useLanguage();
  const [left, setLeft] = useState<SelectedFile | null>(null);
  const [right, setRight] = useState<SelectedFile | null>(null);
  const [error, setError] = useState("");
  const [singleDocument, setSingleDocument] = useState<SingleDocument | null>(null);
  const [singleDocumentError, setSingleDocumentError] = useState("");
  const [classificationResult, setClassificationResult] = useState<ClassificationResult | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);

  const classificationOptions = useMemo(
    () => [...new Set([left && classifyFile(left.name), right && classifyFile(right.name)].filter(Boolean))] as string[],
    [left, right],
  );
  const [classification, setClassification] = useState("");

  async function loadSingleDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSingleDocumentError("");
    setClassificationResult(null);

    if (file.size > MAX_FILE_SIZE) {
      setSingleDocumentError(t("fileTooLarge"));
      event.target.value = "";
      return;
    }

    try {
      const extension = file.name.split(".").pop()?.toLowerCase();
      const mimeType = file.type || (extension === "pdf" ? "application/pdf" : extension === "png" ? "image/png" : extension === "jpg" || extension === "jpeg" ? "image/jpeg" : extension === "webp" ? "image/webp" : "text/plain");
      const isBinary = mimeType === "application/pdf" || mimeType.startsWith("image/");
      setSingleDocument({
        name: file.name,
        content: isBinary ? "" : await file.text(),
        size: file.size,
        mimeType,
        ...(isBinary ? { dataUrl: await readFileAsDataUrl(file) } : {}),
      });
    } catch {
      setSingleDocumentError(t("readFileError", { name: file.name }));
      event.target.value = "";
    }
  }

  async function classifySingleDocument() {
    if (!singleDocument) return;
    setIsClassifying(true);
    setSingleDocumentError("");
    setClassificationResult(null);
    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: singleDocument.name,
          mimeType: singleDocument.mimeType,
          content: singleDocument.content,
          dataUrl: singleDocument.dataUrl,
        }),
      });
      if (!response.ok) {
        const errorKey: Record<number, TranslationKey> = {
          400: "classificationUnsupportedFile",
          413: "fileTooLarge",
          502: "classificationServiceError",
          503: "classificationNotConfigured",
        };
        setSingleDocumentError(t(errorKey[response.status] ?? "classificationServiceError"));
        return;
      }
      const result: unknown = await response.json();
      if (!isClassificationResult(result)) throw new Error("Invalid classification response.");
      setClassificationResult(result);
    } catch {
      setSingleDocumentError(t("classificationConnectionError"));
    } finally {
      setIsClassifying(false);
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
          <h2 id="single-document-title">{t("classifyTypeDocument")}</h2>
          <p>{t("singleDocumentDescription")}</p>
        </div>

        <label className={`single-document-picker${singleDocument ? " has-file" : ""}`}>
          <input
            type="file"
            accept=".txt,.md,.mdx,.json,.yaml,.yml,.xml,.csv,.pdf,.png,.jpg,.jpeg,.webp,.js,.jsx,.ts,.tsx,.py,.java,.go,.rs,.cs,.html,.css"
            onChange={(event) => void loadSingleDocument(event)}
            aria-label={t("singleDocumentLabel")}
          />
          <span className="single-picker-icon">↑</span>
          <span className="single-picker-copy">
            {singleDocument ? (
              <>
                <strong>{singleDocument.name}</strong>
                <small>{formatBytes(singleDocument.size)} · {singleDocument.mimeType}</small>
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

        <button className="button button-primary classify-button" type="button" disabled={!singleDocument || isClassifying} onClick={() => void classifySingleDocument()}>
          {isClassifying ? t("classifyingDocument") : t("classifyTypeDocument")}
          {!isClassifying && <span aria-hidden="true">→</span>}
        </button>

        {classificationResult && (
          <div className="single-document-results" aria-live="polite">
            <div className="single-summary">
              <span className="step-label">{t("fileTypeSummary")}</span>
              <strong>{t(documentTypeTranslation[classificationResult.documentType])}</strong>
              <p>{classificationResult.summary}</p>
            </div>
            <div className="single-tags">
              <span className="step-label">{t("classificationEvidence")}</span>
              <p>{t("confidence")}: {t(confidenceTranslation[classificationResult.confidence])}</p>
              <div className="tag-list">
                {classificationResult.signals.map((signal, index) => <span className="document-tag" key={`${signal}-${index}`}>{signal}</span>)}
              </div>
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

const documentTypeTranslation: Record<DocumentType, TranslationKey> = {
  factura: "invoiceDocument",
  curp: "curpDocument",
  comprobante_domicilio: "proofOfAddressDocument",
};

const confidenceTranslation: Record<ClassificationResult["confidence"], TranslationKey> = {
  high: "confidenceHigh",
  medium: "confidenceMedium",
  low: "confidenceLow",
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read file."));
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

function isClassificationResult(value: unknown): value is ClassificationResult {
  if (typeof value !== "object" || value === null) return false;
  if (!("documentType" in value) || !("confidence" in value) || !("summary" in value) || !("signals" in value)) return false;
  return ["factura", "curp", "comprobante_domicilio"].includes(String(value.documentType)) &&
    ["high", "medium", "low"].includes(String(value.confidence)) &&
    typeof value.summary === "string" &&
    Array.isArray(value.signals) && value.signals.every((signal) => typeof signal === "string");
}
