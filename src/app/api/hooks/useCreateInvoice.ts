import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useApi } from 'api'
import { Paths } from 'api/gen/client'

type InvoiceLine = {
  product_id: number
  quantity: number
}

type CreateInvoiceInput = {
  invoce: {
    customer_id: number
    finalized: boolean
    paid: boolean
    date: string
    deadline: string
    invoice_lines_attributes: InvoiceLine[]
  }
}

type CreatedInvoice = any

export default function useCreateInvoice() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation<CreatedInvoice, Error, Paths.PostInvoices.RequestBody>({
    mutationFn: async (body) => {
      const res = await api.postInvoices({}, body)

      if (res.status < 200 || res.status >= 300) {
        const errorDetail =
          (res as any)?.data?.message || res.statusText || 'Unknown error'
        throw new Error(
          `Failed to create invoice (Status: ${res.status}): ${errorDetail}`
        )
      }

      return res.data as CreatedInvoice
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },

    onError: (error) => {
      console.error('Invoice creation failed:', error.message)
    },
  })
}
