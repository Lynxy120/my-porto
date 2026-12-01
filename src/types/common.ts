export type Locale = "id" | "en";

export interface BilingualText {
  id: string;
  en: string;
}

export interface BilingualList {
  id: string[];
  en: string[];
}

export interface ActionResponse<T = null> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export type SortDirection = "asc" | "desc";

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export function successResponse<T>(data: T): ActionResponse<T> {
  return { success: true, data };
}

export function errorResponse<T = null>(error: string): ActionResponse<T> {
  return { success: false, error };
}

export function getLocalizedText(text: BilingualText, locale: Locale): string {
  return locale === "id" ? text.id || text.en : text.en || text.id;
}

export function getLocalizedList(list: BilingualList, locale: Locale): string[] {
  return locale === "id" ? list.id : list.en;
}
