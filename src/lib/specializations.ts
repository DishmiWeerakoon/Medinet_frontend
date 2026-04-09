export const SPECIALIZATIONS = [
  "Pulmonology",
  "Gastroenterology",
  "Dermatology",
  "Cardiology",
  "Nephrology",
  "Urology",
  "Orthopedics",
  "Rheumatology",
  "Hematology",
  "Psychiatry",
  "Psychology",
  "Neurology",
  "Infectious Diseases",
  "Otolaryngology (ENT)",
  "Gynecology",
  "Andrology",
  "Endocrinology",
  "Emergency Medicine",
  "Toxicology",
  "Trauma Surgery",
  "Oncology",
  "General Medicine",
] as const;

export function normalizeSpecialization(value?: string | null) {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function findSpecializationLabel(value?: string | null) {
  const normalized = normalizeSpecialization(value);
  return SPECIALIZATIONS.find(
    (specialization) => normalizeSpecialization(specialization) === normalized,
  ) ?? value ?? "";
}