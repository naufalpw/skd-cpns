import type { SkbAgencyId, SkbQuizQuestion, SkbResolvedSource } from './skb';

export const SKB_DURATION_SETTING_NOTE =
  'Pengaturan simulasi aplikasi: 1 menit per soal sampai aturan resmi formasi dan periode terkait terverifikasi.';

export interface SkbExpansionQuestionItem {
  id: string;
  positionId:
    | 'kemenkum-pranata-komputer-ahli-pertama'
    | 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama';
  moduleId: string;
  tryoutNumber: 1 | 2 | 3;
  question: string;
  options: [string, string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3 | 4;
  explanation: string;
  origin: 'original_practice';
}

export interface SkbTryoutPackageDefinition {
  code: string;
  packageNumber: number;
  title: string;
  themeLabel: string;
  description: string;
  agencyId: SkbAgencyId;
  agencyShortName: string;
  agencyFullName: string;
  positionId: string;
  positionLabel: string;
  totalQuestions: number;
  durationMinutes: number;
  durationNote: string;
  sourceBanner: string;
  asOf: string;
  catalogVersion: string;
  questions: Array<
    SkbQuizQuestion & {
      moduleTitle: string;
      syllabusGroup: string;
    }
  >;
}

export interface SkbCatalogPositionSummary {
  id: string;
  agencyId: SkbAgencyId;
  agencyShortName: string;
  agencyFullName: string;
  positionLabel: string;
  overview: string;
  mandatoryStatusBanner: string;
  asOf: string;
  sources: SkbResolvedSource[];
  packages: SkbTryoutPackageDefinition[];
}

export interface SkbCatalogAgencySummary {
  id: SkbAgencyId;
  shortName: string;
  fullName: string;
  positions: SkbCatalogPositionSummary[];
}

export interface SkbTryoutCatalog {
  version: string;
  asOf: string;
  agencies: SkbCatalogAgencySummary[];
  findPackage: (
    agencyId: SkbAgencyId,
    positionId: string,
    packageCode?: string,
  ) => SkbTryoutPackageDefinition | null;
  findPosition: (
    agencyId: SkbAgencyId,
    positionId: string,
  ) => SkbCatalogPositionSummary | null;
}
