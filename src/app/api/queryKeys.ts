export const queryKeysHelper = {
  invoices: (params?: {
    page?: number
    per_page?: number
    filter?: string
    sort?: string
  }) => ['invoices', params ?? {}] as const,
  invoice: (id: number) => ['invoice', id] as const,
}
