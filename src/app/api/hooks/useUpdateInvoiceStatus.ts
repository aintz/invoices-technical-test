import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useApi } from 'api'

type mutationProps = {
  id: number
  value: boolean
}

type Props = {
  field: 'finalized' | 'paid'
}

export default function useUpdateInvoiceStatus({ field }: Props) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, value }: mutationProps) => {
      const res = await api.putInvoice(
        { id },
        {
          invoice: {
            id,
            [field]: value,
          },
        }
      )
      if (res.status < 200 || res.status >= 300) {
        throw new Error('Failed to update invoice')
      }
      return res.data
    },

    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['invoice', variables.id] })
    },

    //on a next iteration add the optimistic/rollback
  })
}
