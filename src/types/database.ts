export type UserRole = "owner" | "servant";
export type StudyYear = "خامسة ابتدائي" | "سادسة ابتدائي";

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  birth_date: string | null; // ISO date (YYYY-MM-DD)
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceSettings {
  id: number;
  class_name: string;
  service_name: string;
  description: string | null;
  logo_url: string | null;
  contact_phone: string | null;
  updated_at: string;
  updated_by: string | null;
}

export interface Member {
  id: string;
  full_name: string;
  study_year: StudyYear;
  birth_date: string | null; // ISO date (YYYY-MM-DD)
  phone: string | null;
  father_phone: string | null;
  mother_phone: string | null;
  address: string | null;
  hobbies: string | null;
  favorites: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_by: string | null;
  updated_at: string;
  // populated via join in queries
  servant_name?: string;
  custom_fields?: MemberCustomField[];
}

export interface MemberCustomField {
  id: string;
  member_id: string;
  label: string;
  value: string;
  created_by: string;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  actor_id: string | null;
  actor_name: string;
  action: string;
  details: string;
  created_at: string;
}

export type MemberFormInput = {
  full_name: string;
  study_year: StudyYear;
  birth_date?: string | null;
  phone?: string;
  father_phone?: string;
  mother_phone?: string;
  address?: string;
  hobbies?: string;
  favorites?: string;
  notes?: string;
  custom_fields?: { label: string; value: string }[];
};
