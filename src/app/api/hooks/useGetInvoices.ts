import { useQuery } from '@tanstack/react-query'
import { useApi } from 'api'
import { queryKeysHelper } from '../queryKeys'

type Props = {
  page: number
  per_page: number
  filter?: string
}

export default function useGetInvoices({ page, per_page, filter }: Props) {
  const api = useApi()

  const query = useQuery({
    queryKey: queryKeysHelper.invoices({ page, per_page, filter }),
    queryFn: async () => {
      const res = await api.getInvoices({ page, per_page, filter })
      if (res.status < 200 || res.status >= 300) {
        throw new Error('Error fetching invoices')
      }
      return res.data
    },
  })
  return query
}
