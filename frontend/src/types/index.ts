export interface Directory {
  id: number;
  name: string;
  parent_id: number | null;
  path: string;
  created_at: string;
  updated_at: string;
  children?: Directory[];
  files?: File[];
}

export interface File {
  id: number;
  name: string;
  path: string;
  type: string;
  directory_id: number;
  size: number;
  created_at: string;
  updated_at: string;
  directory?: Directory;
}

export interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'date';
  required?: boolean;
}

export interface Template {
  id: number;
  name: string;
  file_path: string;
  fields: TemplateField[];
  created_at: string;
  updated_at: string;
}

export interface DocumentData {
  [key: string]: string;
}

export interface Document {
  id: number;
  name: string;
  file_id: number | null;
  template_id: number | null;
  status: 'draft' | 'in_progress' | 'completed';
  data: DocumentData;
  created_at: string;
  updated_at: string;
  file?: File;
  template?: Template;
}

export type DocumentStatus = 'draft' | 'in_progress' | 'completed';