"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";

export type Language = "en" | "es";

const translations = {
  en: {
    workspace: "Workspace",
    signIn: "Sign in",
    signOut: "Sign out",
    homeAria: "Document Desk home",
    mainNavigation: "Main navigation",
    dashboardNavigation: "Dashboard navigation",
    languageEnglish: "English",
    languageSpanish: "Español",
    switchToEnglish: "Switch language to English",
    switchToSpanish: "Cambiar idioma a español",
    heroEyebrow: "YOUR DOCUMENT WORKSPACE",
    heroTitleFirst: "Classify and compare",
    heroTitleSecond: "two documents",
    heroDescription: "Load a pair of files to classify them and review their differences side by side. Your documents stay in this browser session.",
    loadFiles: "01 / LOAD YOUR FILES",
    chooseDocuments: "Choose two documents",
    fileLimit: "TEXT-READABLE · UP TO 2 MB EACH",
    originalDocument: "Original document",
    updatedDocument: "Updated document",
    ready: "READY",
    replace: "REPLACE",
    chooseFile: "Choose a file",
    fromDevice: "from your device",
    fileTooLarge: "Each file must be 2 MB or smaller.",
    readFileError: "Could not read {name}. Please try another file.",
    filePreparationError: "Your files could not be prepared for the dashboard. Try smaller files.",
    classification: "CLASSIFICATION",
    filesReady: "Files are ready to review",
    suggestedClassification: "Suggested from the file types you loaded.",
    documentClassification: "Document classification",
    sourceCode: "Source code",
    structuredData: "Structured data",
    textDocument: "Text document",
    generalDocument: "General document",
    mixedDocuments: "Mixed documents",
    localFiles: "Files are processed locally in your browser",
    singleDocumentEyebrow: "OR / SINGLE DOCUMENT",
    singleDocumentTitle: "Classify one document",
    singleDocumentDescription: "Upload a Mexican document and let AI identify its type from its content.",
    classifyTypeDocument: "Classify Type Document",
    classifyingDocument: "Classifying document...",
    singleDocumentLabel: "Document to classify",
    fileTypeSummary: "CLASSIFICATION SUMMARY",
    classificationEvidence: "IDENTIFIED SIGNALS",
    confidence: "Confidence",
    confidenceHigh: "High",
    confidenceMedium: "Medium",
    confidenceLow: "Low",
    invoiceDocument: "Factura (Mexican tax invoice)",
    curpDocument: "CURP",
    proofOfAddressDocument: "Comprobante de domicilio",
    classificationUnsupportedFile: "This file type is not supported. Choose text, XML, PDF, or an image.",
    classificationNotConfigured: "AI classification is not configured. Add the provider API key to the deployment settings.",
    classificationServiceError: "AI classification failed. Please try again.",
    classificationConnectionError: "Could not reach the classification service. Check your connection and try again.",
    associatedTags: "ASSOCIATED TAGS",
    suggestedFromContent: "Suggested from the file type and content.",
    noTopicTags: "No additional topic tags detected.",
    codeSummary: "A source code file, ready for technical review.",
    dataSummary: "A structured data file containing machine-readable records.",
    textSummary: "A text-based document for reading and review.",
    generalSummary: "A readable file that may need a closer look to identify its purpose.",
    tagApi: "API",
    tagAuthentication: "Authentication",
    tagDatabase: "Database",
    tagDocumentation: "Documentation",
    tagTesting: "Testing",
    tagAws: "AWS",
    tagVercel: "Vercel",
    tagReact: "React",
    tagNextjs: "Next.js",
    continueDashboard: "Continue to dashboard",
    privateByDesign: "PRIVATE BY DESIGN",
    noUploads: "DOCUMENT SENT SECURELY FOR AI CLASSIFICATION",
    backWorkspace: "← Back to workspace",
    privateWorkspace: "YOUR PRIVATE WORKSPACE",
    welcomeBack: "Welcome back.",
    loginDescription: "Sign in to open your document dashboard.",
    emailAddress: "Email address",
    emailPlaceholder: "you@company.com",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    signingIn: "Signing in...",
    secureAccess: "Secure, private access to your workspace",
    loginError: "Unable to sign in. Please try again.",
    loginConnectionError: "Unable to reach the sign-in service. Check your connection and try again.",
    loginUnavailable: "Sign-in is not available on this deployment.",
    documentReview: "DOCUMENT REVIEW",
    dashboardTitle: "Your dashboard",
    dashboardDescription: "Review the loaded documents and choose how to see their differences.",
    viewMode: "VIEW MODE",
    simpleComparison: "Simple comparison",
    gitDiff: "Git-style diff",
    logoutError: "Could not sign out. Please try again.",
    logoutConnectionError: "Could not reach the sign-out service. Please try again.",
    noDocuments: "No documents loaded yet",
    loadTwoFiles: "Choose two files in your workspace to start a comparison.",
    loadDocuments: "Load documents",
    changes: "CHANGES",
    lines: "lines",
    processing: "PROCESSING",
    localSession: "Local session",
    documentComparison: "DOCUMENT COMPARISON",
    sideBySide: "Side-by-side view",
    changeReview: "Change review",
    poweredByDiff: "POWERED BY DIFF",
    original: "ORIGINAL",
    updated: "UPDATED",
    diffAria: "Git-style line differences",
    identicalDocuments: "The documents are identical.",
    emptyFile: "(empty file)",
    localComparison: "Comparison runs in your browser. Your file contents are not uploaded.",
  },
  es: {
    workspace: "Espacio de trabajo",
    signIn: "Iniciar sesión",
    signOut: "Cerrar sesión",
    homeAria: "Inicio de Document Desk",
    mainNavigation: "Navegación principal",
    dashboardNavigation: "Navegación del panel",
    languageEnglish: "English",
    languageSpanish: "Español",
    switchToEnglish: "Cambiar idioma a inglés",
    switchToSpanish: "Cambiar idioma a español",
    heroEyebrow: "TU ESPACIO DE DOCUMENTOS",
    heroTitleFirst: "Clasifica y compara",
    heroTitleSecond: "dos documentos",
    heroDescription: "Carga dos archivos para clasificarlos y revisar sus diferencias en paralelo. Tus documentos permanecen en esta sesión del navegador.",
    loadFiles: "01 / CARGA TUS ARCHIVOS",
    chooseDocuments: "Elige dos documentos",
    fileLimit: "TEXTO LEGIBLE · HASTA 2 MB CADA UNO",
    originalDocument: "Documento original",
    updatedDocument: "Documento actualizado",
    ready: "LISTO",
    replace: "REEMPLAZAR",
    chooseFile: "Elige un archivo",
    fromDevice: "de tu dispositivo",
    fileTooLarge: "Cada archivo debe tener 2 MB o menos.",
    readFileError: "No se pudo leer {name}. Prueba con otro archivo.",
    filePreparationError: "No se pudieron preparar los archivos para el panel. Prueba con archivos más pequeños.",
    classification: "CLASIFICACIÓN",
    filesReady: "Los archivos están listos para revisar",
    suggestedClassification: "Sugerida según los tipos de archivo que cargaste.",
    documentClassification: "Clasificación del documento",
    sourceCode: "Código fuente",
    structuredData: "Datos estructurados",
    textDocument: "Documento de texto",
    generalDocument: "Documento general",
    mixedDocuments: "Documentos mixtos",
    localFiles: "Los archivos se procesan localmente en tu navegador",
    singleDocumentEyebrow: "O / DOCUMENTO INDIVIDUAL",
    singleDocumentTitle: "Clasifica un documento",
    singleDocumentDescription: "Carga un documento mexicano y deja que la IA identifique su tipo según el contenido.",
    classifyTypeDocument: "Clasificar tipo de documento",
    classifyingDocument: "Clasificando documento...",
    singleDocumentLabel: "Documento para clasificar",
    fileTypeSummary: "RESUMEN DE CLASIFICACIÓN",
    classificationEvidence: "INDICIOS IDENTIFICADOS",
    confidence: "Confianza",
    confidenceHigh: "Alta",
    confidenceMedium: "Media",
    confidenceLow: "Baja",
    invoiceDocument: "Factura (comprobante fiscal)",
    curpDocument: "CURP",
    proofOfAddressDocument: "Comprobante de domicilio",
    classificationUnsupportedFile: "Este tipo de archivo no es compatible. Elige texto, XML, PDF o una imagen.",
    classificationNotConfigured: "La clasificación con IA no está configurada. Agrega la clave API del proveedor en la configuración del despliegue.",
    classificationServiceError: "Falló la clasificación con IA. Inténtalo de nuevo.",
    classificationConnectionError: "No se pudo conectar al servicio de clasificación. Revisa tu conexión e inténtalo de nuevo.",
    associatedTags: "ETIQUETAS ASOCIADAS",
    suggestedFromContent: "Sugeridas según el tipo de archivo y su contenido.",
    noTopicTags: "No se detectaron otras etiquetas temáticas.",
    codeSummary: "Un archivo de código fuente listo para revisión técnica.",
    dataSummary: "Un archivo de datos estructurados con registros legibles por máquina.",
    textSummary: "Un documento de texto para lectura y revisión.",
    generalSummary: "Un archivo legible que puede requerir una revisión para identificar su propósito.",
    tagApi: "API",
    tagAuthentication: "Autenticación",
    tagDatabase: "Base de datos",
    tagDocumentation: "Documentación",
    tagTesting: "Pruebas",
    tagAws: "AWS",
    tagVercel: "Vercel",
    tagReact: "React",
    tagNextjs: "Next.js",
    continueDashboard: "Ir al panel",
    privateByDesign: "PRIVADO POR DISEÑO",
    noUploads: "DOCUMENTO ENVIADO DE FORMA SEGURA PARA CLASIFICACIÓN CON IA",
    backWorkspace: "← Volver al espacio de trabajo",
    privateWorkspace: "TU ESPACIO PRIVADO",
    welcomeBack: "Qué bueno verte.",
    loginDescription: "Inicia sesión para abrir el panel de documentos.",
    emailAddress: "Correo electrónico",
    emailPlaceholder: "tu@empresa.com",
    password: "Contraseña",
    passwordPlaceholder: "Escribe tu contraseña",
    signingIn: "Iniciando sesión...",
    secureAccess: "Acceso seguro y privado a tu espacio de trabajo",
    loginError: "No se pudo iniciar sesión. Inténtalo de nuevo.",
    loginConnectionError: "No se pudo conectar al servicio de inicio de sesión. Revisa tu conexión e inténtalo de nuevo.",
    loginUnavailable: "El inicio de sesión no está disponible en este despliegue.",
    documentReview: "REVISIÓN DE DOCUMENTOS",
    dashboardTitle: "Tu panel",
    dashboardDescription: "Revisa los documentos cargados y elige cómo ver sus diferencias.",
    viewMode: "VISTA",
    simpleComparison: "Comparación simple",
    gitDiff: "Diferencias estilo Git",
    logoutError: "No se pudo cerrar sesión. Inténtalo de nuevo.",
    logoutConnectionError: "No se pudo conectar al servicio de cierre de sesión. Inténtalo de nuevo.",
    noDocuments: "Aún no hay documentos",
    loadTwoFiles: "Elige dos archivos en tu espacio de trabajo para iniciar una comparación.",
    loadDocuments: "Cargar documentos",
    changes: "CAMBIOS",
    lines: "líneas",
    processing: "PROCESAMIENTO",
    localSession: "Sesión local",
    documentComparison: "COMPARACIÓN DE DOCUMENTOS",
    sideBySide: "Vista en paralelo",
    changeReview: "Revisión de cambios",
    poweredByDiff: "CON TECNOLOGÍA DIFF",
    original: "ORIGINAL",
    updated: "ACTUALIZADO",
    diffAria: "Diferencias de líneas estilo Git",
    identicalDocuments: "Los documentos son idénticos.",
    emptyFile: "(archivo vacío)",
    localComparison: "La comparación se ejecuta en tu navegador. El contenido de tus archivos no se carga.",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

type LanguageContextValue = {
  language: Language;
  toggleLanguage: () => void;
  t: (key: TranslationKey, values?: Record<string, string>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const LANGUAGE_STORAGE_KEY = "document-desk-language";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (storedLanguage === "en" || storedLanguage === "es") setLanguage(storedLanguage);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function toggleLanguage() {
    const nextLanguage = language === "en" ? "es" : "en";
    setLanguage(nextLanguage);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
  }

  function t(key: TranslationKey, values?: Record<string, string>): string {
    let text: string = translations[language][key];
    for (const [name, value] of Object.entries(values ?? {})) {
      text = text.replace(`{${name}}`, value);
    }
    return text;
  }

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider.");
  return context;
}

export function LanguageToggle() {
  const { language, toggleLanguage, t } = useLanguage();
  const nextLanguage = language === "en" ? "es" : "en";

  return (
    <button
      className="language-toggle"
      type="button"
      onClick={toggleLanguage}
      aria-label={nextLanguage === "es" ? t("switchToSpanish") : t("switchToEnglish")}
      title={nextLanguage === "es" ? t("switchToSpanish") : t("switchToEnglish")}
    >
      <span className="language-code">{nextLanguage.toUpperCase()}</span>
      {nextLanguage === "es" ? t("languageSpanish") : t("languageEnglish")}
    </button>
  );
}
