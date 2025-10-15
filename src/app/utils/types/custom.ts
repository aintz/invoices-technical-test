import type { Invoice, Product } from 'types'

export type FormattedInvoice = Invoice & {
  formattedTotal: string
  formattedTax: string
}

export type InvoiceLine = {
  product: Product | null
  quantity: number | null
}

export type InvoiceForm = {
  finalized: boolean
  paid: boolean
  date: string
  deadline: string
  invoice_lines_attributes: InvoiceLine[]
}
