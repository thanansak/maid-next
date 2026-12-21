import api from "@/lib/axios";

// ============================================================
// CRUD Service Factory
// ============================================================

export interface CrudService<TData, TFormData> {
  getAll: () => Promise<{ data: TData[] }>;
  create: (data: TFormData) => Promise<{ data: TData }>;
  update: (id: number | string, data: TFormData) => Promise<{ data: TData }>;
  delete: (id: number | string) => Promise<{ data: unknown }>;
  sort: (orderedIds: (number | string)[]) => Promise<{ data: unknown }>;
  publish: (id: number | string) => Promise<{ data: TData }>;
}

/**
 * Create a standard CRUD service for a given API resource.
 *
 * @example
 * ```ts
 * export const roleService = createCrudService<Role, RoleFormData>("/api/roles");
 * ```
 */
export function createCrudService<TData, TFormData>(
  basePath: string,
): CrudService<TData, TFormData> {
  return {
    getAll: () => api.get<TData[]>(basePath),
    create: (data: TFormData) => api.post<TData>(basePath, data),
    update: (id: number | string, data: TFormData) =>
      api.put<TData>(`${basePath}/${id}`, data),
    delete: (id: number | string) => api.delete(`${basePath}/${id}`),
    sort: (orderedIds: (number | string)[]) =>
      api.post(`${basePath}/sort`, { orderedIds }),
    publish: (id: number | string) =>
      api.patch<TData>(`${basePath}/${id}/publish`),
  };
}
