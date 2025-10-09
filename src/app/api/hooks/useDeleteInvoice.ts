import { useApi } from 'api'
import { useQueryClient, useMutation } from '@tanstack/react-query'

export default function useDeleteInvoice() {
  const api = useApi()

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await api.deleteInvoice({ id })
      if (res.status < 200 || res.status >= 300) {
        throw new Error('Failed to delete invoice')
      }
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
    onError: (error) => {
      if (error instanceof Error) {
        console.error('Error deleting invoice:', error.message)
        alert(`Error deleting invoice: ${error.message}`) // Replace with your notification system
      }
    },
  })
}
