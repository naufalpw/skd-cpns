import {
  CANONICAL_LABELS,
  CATEGORIES,
  DIFFICULTIES,
  validateOptionWeightsForCategory,
  type CanonicalLabel,
  type Category,
  type Difficulty,
  type ImportRowError,
  type QuestionStatus,
} from '@skd/shared';
import type { StorageProvider } from '../services/storage.service';

export interface SubTopicLookup {
  id: string;
  code: string;
  category: Category;
  name: string;
}

export interface ValidatedImportOption {
  canonicalLabel: CanonicalLabel;
  displayOrder: number;
  optionText: string;
  imageUrl: string | null;
  scoreWeight: number;
  rationale: string | null;
}

export interface ValidatedImportQuestion {
  row: number;
  category: Category;
  subTopicId: string;
  subTopicCode: string;
  stem: string;
  imageUrl: string | null;
  imageAlt: string | null;
  shuffleOptions: boolean;
  difficulty: Difficulty;
  status: QuestionStatus;
  applicableEditions: string[];
  explanation: string;
  options: ValidatedImportOption[];
}

export interface RawImportRow {
  row: number;
  data: Record<string, unknown>;
}

export interface ImportValidationResult {
  totalRows: number;
  validRows: ValidatedImportQuestion[];
  errors: ImportRowError[];
}

const IMPORT_ALLOWED_STATUSES = new Set<QuestionStatus>(['draft', 'review', 'published']);

function asTrimmedString(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object' && 'text' in (val as Record<string, unknown>)) {
    return String((val as { text?: unknown }).text ?? '').trim();
  }
  return String(val).trim();
}

function parseBooleanField(val: unknown, defaultValue: boolean): { ok: boolean; value: boolean } {
  if (val === undefined || val === null || val === '') {
    return { ok: true, value: defaultValue };
  }
  if (typeof val === 'boolean') return { ok: true, value: val };
  const s = String(val).trim().toLowerCase();
  if (['true', '1', 'yes', 'ya'].includes(s)) return { ok: true, value: true };
  if (['false', '0', 'no', 'tidak'].includes(s)) return { ok: true, value: false };
  return { ok: false, value: defaultValue };
}

function parseIntegerField(val: unknown): { ok: boolean; value: number } {
  if (val === undefined || val === null || String(val).trim() === '') {
    return { ok: false, value: NaN };
  }
  const n = Number(val);
  if (!Number.isInteger(n)) return { ok: false, value: NaN };
  return { ok: true, value: n };
}

export async function parseImportFile(
  buffer: Buffer,
  filename: string,
  mimeType?: string,
): Promise<RawImportRow[]> {
  const lower = filename.toLowerCase();

  if (lower.endsWith('.json') || mimeType === 'application/json') {
    let parsed: unknown;
    try {
      parsed = JSON.parse(buffer.toString('utf8'));
    } catch {
      throw new Error('Format JSON tidak valid. Pastikan struktur JSON benar.');
    }
    const items = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { questions?: unknown }).questions)
        ? (parsed as { questions: unknown[] }).questions
        : null;

    if (!items) {
      throw new Error('File JSON harus berupa array soal atau objek dengan properti "questions".');
    }

    return items.map((item, idx) => ({
      row: idx + 1,
      data: item && typeof item === 'object' ? (item as Record<string, unknown>) : {},
    }));
  }

  if (
    lower.endsWith('.xlsx') ||
    mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ) {
    const { default: ExcelJS } = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
    const sheet = workbook.worksheets[0];
    if (!sheet) {
      throw new Error('File Excel tidak memiliki worksheet.');
    }

    const headerRow = sheet.getRow(1);
    const headers: string[] = [];
    headerRow.eachCell({ includeEmpty: true }, (cell, colNum) => {
      headers[colNum] = asTrimmedString(cell.value).toLowerCase();
    });

    const rows: RawImportRow[] = [];
    sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return;
      const obj: Record<string, unknown> = {};
      let hasAnyValue = false;
      row.eachCell({ includeEmpty: true }, (cell, colNum) => {
        const key = headers[colNum];
        if (!key) return;
        const val = cell.value;
        if (val !== null && val !== undefined && String(val).trim() !== '') {
          hasAnyValue = true;
        }
        obj[key] = val;
      });
      if (hasAnyValue) {
        rows.push({ row: rowNumber, data: obj });
      }
    });
    return rows;
  }

  if (lower.endsWith('.csv') || mimeType === 'text/csv' || mimeType === 'text/plain') {
    try {
      const { parse: parseCsv } = await import('csv-parse/sync');
      const records = parseCsv(buffer, {
        columns: (header: string[]) => header.map((h) => h.trim().toLowerCase()),
        skip_empty_lines: true,
        trim: true,
        bom: true,
      }) as Record<string, unknown>[];

      return records.map((rec, idx) => ({
        row: idx + 2, // Row 1 is CSV header
        data: rec,
      }));
    } catch (err) {
      throw new Error(
        `Gagal membaca file CSV: ${err instanceof Error ? err.message : 'Format CSV tidak valid'}`,
      );
    }
  }

  throw new Error('Format file tidak didukung. Gunakan file .csv, .xlsx, atau .json.');
}

function extractRawOptions(
  data: Record<string, unknown>,
): Array<{
  label: CanonicalLabel;
  text: string;
  imageUrlRaw: string;
  weightRaw: unknown;
  rationale: string;
}> | null {
  // Nested JSON options array format
  if (Array.isArray(data.options)) {
    const byLabel = new Map<
      string,
      { text: string; imageUrlRaw: string; weightRaw: unknown; rationale: string }
    >();

    for (const item of data.options) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      const lbl = asTrimmedString(obj.canonicalLabel ?? obj.canonical_label ?? obj.label).toUpperCase();
      if (!lbl) continue;
      byLabel.set(lbl, {
        text: asTrimmedString(obj.optionText ?? obj.option_text ?? obj.text),
        imageUrlRaw: asTrimmedString(obj.imageUrl ?? obj.image_url),
        weightRaw: obj.scoreWeight ?? obj.score_weight ?? obj.weight,
        rationale: asTrimmedString(obj.rationale),
      });
    }

    return CANONICAL_LABELS.map((label) => {
      const found = byLabel.get(label);
      return {
        label,
        text: found?.text ?? '',
        imageUrlRaw: found?.imageUrlRaw ?? '',
        weightRaw: found?.weightRaw,
        rationale: found?.rationale ?? '',
      };
    });
  }

  // Flat CSV/Excel columns: option_a_text, option_a_image_url, option_a_weight, option_a_rationale ...
  return CANONICAL_LABELS.map((label) => {
    const l = label.toLowerCase();
    return {
      label,
      text: asTrimmedString(data[`option_${l}_text`] ?? data[`option${label}Text`]),
      imageUrlRaw: asTrimmedString(data[`option_${l}_image_url`] ?? data[`option${label}ImageUrl`]),
      weightRaw: data[`option_${l}_weight`] ?? data[`option${label}Weight`],
      rationale: asTrimmedString(data[`option_${l}_rationale`] ?? data[`option${label}Rationale`]),
    };
  });
}

export async function validateImportRows(params: {
  rows: RawImportRow[];
  subTopicsByCode: Map<string, SubTopicLookup>;
  storage: StorageProvider;
}): Promise<ImportValidationResult> {
  const { rows, subTopicsByCode, storage } = params;
  const validRows: ValidatedImportQuestion[] = [];
  const errors: ImportRowError[] = [];

  for (const { row, data } of rows) {
    const rowErrors: ImportRowError[] = [];

    const categoryRaw = asTrimmedString(data.category).toUpperCase();
    const isCategoryValid = (CATEGORIES as readonly string[]).includes(categoryRaw);
    const category = (isCategoryValid ? categoryRaw : 'TWK') as Category;
    if (!isCategoryValid) {
      rowErrors.push({
        row,
        field: 'category',
        code: 'INVALID_CATEGORY',
        message: `Kategori "${categoryRaw || '(kosong)'}" tidak valid. Harus salah satu dari: TWK, TIU, TKP.`,
      });
    }

    const subTopicCode = asTrimmedString(data.sub_topic_code ?? data.subTopicCode).toUpperCase();
    const subTopic = subTopicsByCode.get(subTopicCode);
    if (!subTopic) {
      rowErrors.push({
        row,
        field: 'sub_topic_code',
        code: 'INVALID_SUB_TOPIC',
        message: `Kode sub-topik "${subTopicCode || '(kosong)'}" tidak ditemukan pada taksonomi aktif.`,
      });
    } else if (isCategoryValid && subTopic.category !== category) {
      rowErrors.push({
        row,
        field: 'sub_topic_code',
        code: 'SUB_TOPIC_CATEGORY_MISMATCH',
        message: `Sub-topik "${subTopicCode}" milik kategori ${subTopic.category}, tidak sesuai dengan kategori baris (${category}).`,
      });
    }

    const stem = asTrimmedString(data.stem);
    if (stem.length < 5) {
      rowErrors.push({
        row,
        field: 'stem',
        code: 'INVALID_STEM',
        message: 'Teks soal (stem) wajib diisi minimal 5 karakter.',
      });
    }

    const explanation = asTrimmedString(data.explanation);
    if (explanation.length < 5) {
      rowErrors.push({
        row,
        field: 'explanation',
        code: 'INVALID_EXPLANATION',
        message: 'Pembahasan (explanation) wajib diisi minimal 5 karakter.',
      });
    }

    const difficultyRaw = asTrimmedString(data.difficulty || 'medium').toLowerCase();
    const isDiffValid = (DIFFICULTIES as readonly string[]).includes(difficultyRaw);
    if (!isDiffValid) {
      rowErrors.push({
        row,
        field: 'difficulty',
        code: 'INVALID_DIFFICULTY',
        message: `Tingkat kesulitan "${difficultyRaw}" tidak valid (gunakan: easy, medium, hard).`,
      });
    }

    const statusRaw = asTrimmedString(data.status || 'draft').toLowerCase() as QuestionStatus;
    if (!IMPORT_ALLOWED_STATUSES.has(statusRaw)) {
      rowErrors.push({
        row,
        field: 'status',
        code: 'INVALID_STATUS',
        message: `Status "${statusRaw}" tidak valid untuk import (gunakan: draft, review, published).`,
      });
    }

    const shuffleParsed = parseBooleanField(data.shuffle_options ?? data.shuffleOptions, true);
    if (!shuffleParsed.ok) {
      rowErrors.push({
        row,
        field: 'shuffle_options',
        code: 'INVALID_BOOLEAN',
        message: 'Nilai shuffle_options harus boolean (true/false).',
      });
    }

    // Optional edition tags (CSV comma-separated e.g. "2024,2026" or JSON string[]; defaults to ['2026'])
    const rawEditions =
      data.applicable_editions ?? data.applicableEditions ?? data.editions;
    let applicableEditions: string[] = ['2026'];
    if (Array.isArray(rawEditions)) {
      const cleaned = [
        ...new Set(rawEditions.map((e) => asTrimmedString(e)).filter(Boolean)),
      ];
      if (cleaned.length === 0 || cleaned.some((e) => e.length < 2 || e.length > 32)) {
        rowErrors.push({
          row,
          field: 'applicable_editions',
          code: 'INVALID_EDITIONS',
          message: 'Daftar edisi tahun tidak valid (minimal 2 karakter per kode, contoh: ["2019", "2024", "2026"]).',
        });
      } else {
        applicableEditions = cleaned;
      }
    } else if (rawEditions !== undefined && rawEditions !== null && asTrimmedString(rawEditions) !== '') {
      const cleaned = [
        ...new Set(
          asTrimmedString(rawEditions)
            .split(/[;,|]/)
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      ];
      if (cleaned.length === 0 || cleaned.some((e) => e.length < 2 || e.length > 32)) {
        rowErrors.push({
          row,
          field: 'applicable_editions',
          code: 'INVALID_EDITIONS',
          message: 'Format edisi tidak valid. Contoh: "2026" atau "2019,2024,2026".',
        });
      } else {
        applicableEditions = cleaned;
      }
    }

    const imageUrlRaw = asTrimmedString(data.image_url ?? data.imageUrl);
    const imageAlt = asTrimmedString(data.image_alt ?? data.imageAlt) || null;
    let imageUrl: string | null = null;
    if (imageUrlRaw) {
      if (imageUrlRaw.startsWith('/media/')) {
        const exists = await storage.existsByMediaUrl(imageUrlRaw);
        if (!exists) {
          rowErrors.push({
            row,
            field: 'image_url',
            code: 'IMAGE_NOT_FOUND',
            message: `Referensi gambar lokal "${imageUrlRaw}" tidak ditemukan di storage.`,
          });
        } else {
          imageUrl = imageUrlRaw;
        }
      } else {
        try {
          const parsedUrl = new URL(imageUrlRaw);
          if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            throw new Error('bad protocol');
          }
          imageUrl = imageUrlRaw;
        } catch {
          rowErrors.push({
            row,
            field: 'image_url',
            code: 'INVALID_IMAGE_URL',
            message: `Format image_url "${imageUrlRaw}" tidak valid. Gunakan path /media/... yang tersedia atau URL http(s).`,
          });
        }
      }
    }

    const rawOptions = extractRawOptions(data);
    const validatedOptions: ValidatedImportOption[] = [];
    let allOptionWeightsParsed = true;

    if (!rawOptions || rawOptions.length !== 5) {
      rowErrors.push({
        row,
        field: 'options',
        code: 'INVALID_OPTIONS_COUNT',
        message: 'Setiap soal wajib memiliki tepat 5 opsi (A–E).',
      });
      allOptionWeightsParsed = false;
    } else {
      for (let idx = 0; idx < rawOptions.length; idx++) {
        const opt = rawOptions[idx]!;
        const lowerLbl = opt.label.toLowerCase();
        if (!opt.text) {
          rowErrors.push({
            row,
            field: `option_${lowerLbl}_text`,
            code: 'EMPTY_OPTION_TEXT',
            message: `Teks opsi ${opt.label} tidak boleh kosong.`,
          });
        }

        let optImageUrl: string | null = null;
        if (opt.imageUrlRaw) {
          if (opt.imageUrlRaw.startsWith('/media/')) {
            const exists = await storage.existsByMediaUrl(opt.imageUrlRaw);
            if (!exists) {
              rowErrors.push({
                row,
                field: `option_${lowerLbl}_image_url`,
                code: 'OPTION_IMAGE_NOT_FOUND',
                message: `Gambar opsi ${opt.label} "${opt.imageUrlRaw}" tidak ditemukan di storage.`,
              });
            } else {
              optImageUrl = opt.imageUrlRaw;
            }
          } else {
            try {
              const parsedOptUrl = new URL(opt.imageUrlRaw);
              if (!['http:', 'https:'].includes(parsedOptUrl.protocol)) {
                throw new Error('bad protocol');
              }
              optImageUrl = opt.imageUrlRaw;
            } catch {
              rowErrors.push({
                row,
                field: `option_${lowerLbl}_image_url`,
                code: 'INVALID_OPTION_IMAGE_URL',
                message: `Format gambar opsi ${opt.label} "${opt.imageUrlRaw}" tidak valid. Gunakan path /media/... atau URL http(s).`,
              });
            }
          }
        }

        const weightParsed = parseIntegerField(opt.weightRaw);
        if (!weightParsed.ok || weightParsed.value < 0 || weightParsed.value > 5) {
          allOptionWeightsParsed = false;
          rowErrors.push({
            row,
            field: `option_${lowerLbl}_weight`,
            code: 'INVALID_OPTION_WEIGHT',
            message: `Bobot opsi ${opt.label} harus bilangan bulat 0–5.`,
          });
        } else {
          validatedOptions.push({
            canonicalLabel: opt.label,
            displayOrder: idx,
            optionText: opt.text,
            imageUrl: optImageUrl,
            scoreWeight: weightParsed.value,
            rationale: opt.rationale || null,
          });
        }
      }
    }

    if (isCategoryValid && allOptionWeightsParsed && validatedOptions.length === 5) {
      const weightCheck = validateOptionWeightsForCategory(
        category,
        validatedOptions.map((o) => o.scoreWeight),
      );
      if (!weightCheck.valid) {
        rowErrors.push({
          row,
          field: 'options',
          code: category === 'TKP' ? 'INVALID_TKP_WEIGHTS' : 'INVALID_TWK_TIU_WEIGHTS',
          message: weightCheck.error ?? 'Komposisi bobot opsi tidak sesuai aturan kategori.',
        });
      }
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
    } else if (subTopic) {
      validRows.push({
        row,
        category,
        subTopicId: subTopic.id,
        subTopicCode: subTopic.code,
        stem,
        imageUrl,
        imageAlt,
        shuffleOptions: shuffleParsed.value,
        difficulty: difficultyRaw as Difficulty,
        status: statusRaw,
        applicableEditions,
        explanation,
        options: validatedOptions,
      });
    }
  }

  return {
    totalRows: rows.length,
    validRows,
    errors,
  };
}
