export const LEGAL_VERSION = "2026-12-22.preliminar";

export const LEGAL_VERSIONS = { terms: LEGAL_VERSION, privacy: LEGAL_VERSION } as const;

export type LegalDocumentType = "terms" | "privacy";

export function hasRequiredAcceptances(
  documents: Array<{ document_type: string; document_version: string }>,
): boolean {
  return (
    documents.some(
      (document) =>
        document.document_type === "terms" && document.document_version === LEGAL_VERSIONS.terms,
    ) &&
    documents.some(
      (document) =>
        document.document_type === "privacy" &&
        document.document_version === LEGAL_VERSIONS.privacy,
    )
  );
}
