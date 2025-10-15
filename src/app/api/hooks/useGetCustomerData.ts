import { useQuery } from '@tanstack/react-query'
import { useApi } from 'api'
import type { Customer } from 'types'

type Props = {
  customer_id: number | null
}
export default function useGetCustomerData({ customer_id }: Props) {
  const api = useApi()

  const query = useQuery({
    queryKey: ['customer', customer_id],
    queryFn: async (): Promise<Customer | null> => {
      if (!customer_id) return null

      const { data } = await api.getSearchCustomers({
        query: '',
        per_page: 100,
        page: 1,
      })

      const foundCustomer = data.customers.find((c) => c.id === customer_id)
      return foundCustomer || null
    },
    enabled: !!customer_id,
  })
  return query
}
