export type ImportClass = {
  id: string;
  name: string;
  division: string;
  academic_year: string;
  status: string;
};

export type StudentImportRow = {
  line: number;
  studentNumber: string;
  fullName: string;
  classId: string | null;
  classLabel: string;
  errors: string[];
};

export type StudentImportPreview = {
  rows: StudentImportRow[];
  error: string | null;
};

type ParsedCsv = { headers: string[]; rows: string[][]; error: string | null };

function parseCsv(source: string, maxRows: number): ParsedCsv {
  const matrix: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let afterQuote = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
        afterQuote = true;
      } else {
        field += char;
      }
      continue;
    }

    if (afterQuote) {
      if (char === ",") {
        row.push(field); field = ""; afterQuote = false;
      } else if (char === "\n" || char === "\r") {
        if (char === "\r" && source[i + 1] === "\n") i += 1;
        row.push(field); matrix.push(row); row = []; field = ""; afterQuote = false;
      } else if (char !== " " && char !== "\t") {
        return { headers: [], rows: [], error: "Unexpected character after a quoted CSV field." };
      }
      continue;
    }

    if (char === '"') {
      if (field.length > 0) return { headers: [], rows: [], error: "A quoted CSV field must start with a quotation mark." };
      quoted = true;
    } else if (char === ",") {
      row.push(field); field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i += 1;
      row.push(field); matrix.push(row); row = []; field = "";
    } else {
      field += char;
    }
  }

  if (quoted) return { headers: [], rows: [], error: "The CSV contains an unclosed quotation mark." };
  if (field.length > 0 || row.length > 0 || afterQuote) {
    row.push(field);
    matrix.push(row);
  }

  const nonEmpty = matrix.filter(cells => cells.some(value => value.trim() !== ""));
  if (nonEmpty.length < 2) return { headers: [], rows: [], error: "The CSV needs a header row and at least one student row." };
  if (nonEmpty.length - 1 > maxRows) return { headers: [], rows: [], error: "The file exceeds the 500-row import limit." };

  const headers = nonEmpty[0].map((value, index) =>
    (index === 0 ? value.replace(/^\uFEFF/, "") : value).trim().toLowerCase().replace(/\s+/g, "_")
  );
  if (headers.some(header => !header)) return { headers: [], rows: [], error: "Every CSV column needs a header." };
  if (new Set(headers).size !== headers.length) return { headers: [], rows: [], error: "The CSV contains duplicate column headers." };
  return { headers, rows: nonEmpty.slice(1), error: null };
}

export function previewStudentCsv(
  source: string,
  classes: ImportClass[],
  existingStudentNumbers: string[],
): StudentImportPreview {
  const parsed = parseCsv(source, 500);
  if (parsed.error) return { rows: [], error: parsed.error };
  const required = ["student_number", "full_name"];
  const missing = required.filter(header => !parsed.headers.includes(header));
  if (missing.length) return { rows: [], error: "Required CSV columns are missing: " + missing.join(", ") + "." };

  const existing = new Set(existingStudentNumbers.map(value => value.trim().toLowerCase()));
  const seen = new Set<string>();
  const rows = parsed.rows.map((cells, index): StudentImportRow => {
    const values = new Map(parsed.headers.map((header, column) => [header, (cells[column] ?? "").trim()]));
    const studentNumber = values.get("student_number") ?? "";
    const fullName = values.get("full_name") ?? "";
    const className = values.get("class_name") ?? "";
    const division = values.get("division") ?? "";
    const academicYear = values.get("academic_year") ?? "";
    const errors: string[] = [];
    const normalizedNumber = studentNumber.toLowerCase();

    if (!studentNumber) errors.push("Student number is required.");
    else if (studentNumber.length > 40) errors.push("Student number exceeds 40 characters.");
    else if (existing.has(normalizedNumber)) errors.push("Student number already exists in this institution.");
    else if (seen.has(normalizedNumber)) errors.push("Student number is duplicated in this file.");
    if (normalizedNumber) seen.add(normalizedNumber);

    if (!fullName) errors.push("Full name is required.");
    else if (fullName.length > 160) errors.push("Full name exceeds 160 characters.");

    let classId: string | null = null;
    let classLabel = "Unassigned";
    if (className || division || academicYear) {
      if (!className || !academicYear) {
        errors.push("Class name and academic year are both required when assigning a class.");
      } else {
        const matches = classes.filter(item =>
          item.status === "active" &&
          item.name.trim().toLowerCase() === className.toLowerCase() &&
          (item.division ?? "").trim().toLowerCase() === division.toLowerCase() &&
          item.academic_year === academicYear
        );
        if (matches.length !== 1) {
          errors.push(matches.length === 0 ? "Class was not found for this academic year and division." : "Class match is ambiguous.");
        } else {
          classId = matches[0].id;
          classLabel = matches[0].name + (matches[0].division ? " · " + matches[0].division : "") + " · " + matches[0].academic_year;
        }
      }
    }

    return { line: index + 2, studentNumber, fullName, classId, classLabel, errors };
  });

  return { rows, error: null };
}
