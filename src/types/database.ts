import type { BilingualList, BilingualText } from "@/types/common";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProjectCategory = "AI & Data" | "Backend" | "Fullstack";
export type ProjectStatus = "draft" | "published";
export type ExperienceType = "Competition" | "Internship" | "Organization";
export type AuditSeverity = "INFO" | "WARNING" | "CRITICAL";
export type AuditEntity =
  | "AUTH"
  | "PROJECT"
  | "EXPERIENCE"
  | "CERTIFICATE"
  | "SYSTEM";
export type AuditAction =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "MFA_VERIFIED"
  | "LOGOUT"
  | "RATE_LIMITED"
  | "PROJECT_CREATED"
  | "PROJECT_UPDATED"
  | "PROJECT_DELETED"
  | "EXPERIENCE_CREATED"
  | "EXPERIENCE_UPDATED"
  | "EXPERIENCE_DELETED"
  | "CERTIFICATE_CREATED"
  | "CERTIFICATE_UPDATED"
  | "CERTIFICATE_DELETED"
  | "CV_UPDATED"
  | "ASSET_UPLOADED"
  | "ASSET_DELETED"
  | "AI_TRANSLATED"
  | "GITHUB_FETCHED"
  | "BACKUP_EXPORTED"
  | "BACKUP_RESTORED";

export interface MetricsStrip {
  data_input: BilingualText;
  core_logic: BilingualText;
  impact: BilingualText;
}

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          title: Json;
          slug: string;
          category: ProjectCategory;
          summary: Json;
          metrics_strip: Json;
          problem_data: Json;
          pipeline_logic: Json;
          impact_result: Json;
          tech_stack: string[];
          github_url: string | null;
          demo_url: string | null;
          thumbnail_url: string | null;
          gallery_urls: string[];
          is_featured: boolean;
          status: ProjectStatus;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: Json;
          slug: string;
          category: ProjectCategory;
          summary: Json;
          metrics_strip: Json;
          problem_data: Json;
          pipeline_logic: Json;
          impact_result: Json;
          tech_stack?: string[];
          github_url?: string | null;
          demo_url?: string | null;
          thumbnail_url?: string | null;
          gallery_urls?: string[];
          is_featured?: boolean;
          status?: ProjectStatus;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: Json;
          slug?: string;
          category?: ProjectCategory;
          summary?: Json;
          metrics_strip?: Json;
          problem_data?: Json;
          pipeline_logic?: Json;
          impact_result?: Json;
          tech_stack?: string[];
          github_url?: string | null;
          demo_url?: string | null;
          thumbnail_url?: string | null;
          gallery_urls?: string[];
          is_featured?: boolean;
          status?: ProjectStatus;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      experiences: {
        Row: {
          id: string;
          role_title: Json;
          organization: string;
          type: ExperienceType;
          period: string;
          highlights: Json;
          tags: string[];
          image_url: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          role_title: Json;
          organization: string;
          type: ExperienceType;
          period: string;
          highlights: Json;
          tags?: string[];
          image_url?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          role_title?: Json;
          organization?: string;
          type?: ExperienceType;
          period?: string;
          highlights?: Json;
          tags?: string[];
          image_url?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      certificates: {
        Row: {
          id: string;
          title: Json;
          issuer: string;
          issue_date: string;
          credential_url: string | null;
          image_url: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: Json;
          issuer: string;
          issue_date: string;
          credential_url?: string | null;
          image_url: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: Json;
          issuer?: string;
          issue_date?: string;
          credential_url?: string | null;
          image_url?: string;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          action: AuditAction;
          entity: AuditEntity;
          details: Json;
          severity: AuditSeverity;
          created_at: string;
        };
        Insert: {
          id?: string;
          action: AuditAction;
          entity: AuditEntity;
          details?: Json;
          severity?: AuditSeverity;
          created_at?: string;
        };
        Update: {
          id?: string;
          action?: AuditAction;
          entity?: AuditEntity;
          details?: Json;
          severity?: AuditSeverity;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      log_auth_event: {
        Args: {
          p_action: string;
          p_details?: Json;
        };
        Returns: string;
      };
      count_recent_login_failures: {
        Args: {
          p_ip_hash: string;
          p_window_minutes?: number;
        };
        Returns: number;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
export type ProjectInsert = Database["public"]["Tables"]["projects"]["Insert"];
export type ProjectUpdate = Database["public"]["Tables"]["projects"]["Update"];
export type ExperienceRow = Database["public"]["Tables"]["experiences"]["Row"];
export type ExperienceInsert =
  Database["public"]["Tables"]["experiences"]["Insert"];
export type ExperienceUpdate =
  Database["public"]["Tables"]["experiences"]["Update"];
export type CertificateRow =
  Database["public"]["Tables"]["certificates"]["Row"];
export type CertificateInsert =
  Database["public"]["Tables"]["certificates"]["Insert"];
export type CertificateUpdate =
  Database["public"]["Tables"]["certificates"]["Update"];
export type AuditLogRow = Database["public"]["Tables"]["audit_logs"]["Row"];
export type AuditLogInsert =
  Database["public"]["Tables"]["audit_logs"]["Insert"];
export type AuditLogUpdate =
  Database["public"]["Tables"]["audit_logs"]["Update"];

export interface ProjectCardDTO {
  id: string;
  title: BilingualText;
  slug: string;
  category: ProjectCategory;
  summary: BilingualText;
  thumbnailUrl: string | null;
  techStack: string[];
  isFeatured: boolean;
  sortOrder: number;
}

export interface ProjectDetailDTO extends ProjectCardDTO {
  metricsStrip: MetricsStrip;
  problemData: BilingualText;
  pipelineLogic: BilingualText;
  impactResult: BilingualText;
  galleryUrls: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  status: ProjectStatus;
}

export interface ProjectFormInput {
  title: BilingualText;
  slug: string;
  category: ProjectCategory;
  summary: BilingualText;
  metricsStrip: MetricsStrip;
  problemData: BilingualText;
  pipelineLogic: BilingualText;
  impactResult: BilingualText;
  techStack: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  thumbnailUrl: string | null;
  galleryUrls: string[];
  isFeatured: boolean;
  status: ProjectStatus;
  sortOrder: number;
}

export interface ExperienceDTO {
  id: string;
  roleTitle: BilingualText;
  organization: string;
  type: ExperienceType;
  period: string;
  highlights: BilingualList;
  tags: string[];
  imageUrl: string | null;
  sortOrder: number;
}

export interface CertificateDTO {
  id: string;
  title: BilingualText;
  issuer: string;
  issueDate: string;
  credentialUrl: string | null;
  imageUrl: string;
  sortOrder: number;
}

export interface AuditLogDTO {
  id: string;
  action: AuditAction;
  entity: AuditEntity;
  details: Json;
  severity: AuditSeverity;
  createdAt: string;
}

export interface AuthUserDTO {
  id: string;
  email: string | null;
  lastSignInAt: string | null;
  createdAt: string;
}

export interface MfaFactorDTO {
  id: string;
  friendlyName: string | null;
  factorType: string;
  status: string;
}

export interface AuthSecuritySnapshotDTO {
  user: AuthUserDTO;
  currentAssuranceLevel: "aal1" | "aal2" | null;
  nextAssuranceLevel: "aal1" | "aal2" | null;
  mfaFactors: MfaFactorDTO[];
}
