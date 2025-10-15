import { useQuery } from '@tanstack/react-query'
import { useApi } from 'api'
import { queryKeysHelper } from '../queryKeys'

type Props = {
  id: number | null
}

export default function useGetInvoiceDetails({ id }: Props) {
  const api = useApi()

  const query = useQuery({
    queryKey: queryKeysHelper.invoice(id as number),
    queryFn: async () => {
      const res = await api.getInvoice(id)
      if (res.status < 200 || res.status >= 300) {
        throw new Error('Error fetching invoice details')
      }
      return res.data
    },
  })
  return query
}
