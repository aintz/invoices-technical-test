import { useCallback } from 'react'
import { Customer } from 'types'
import { useApi } from 'api'
import { GroupBase } from 'react-select'
import { LoadOptions } from 'react-select-async-paginate'

interface Props {
  value: Customer | null
  onChange: (Customer: Customer | null) => void
}

export default function useCustomerAutocomplete({ value, onChange }: Props) {
  const api = useApi()

  const loadOptions: LoadOptions<
    Customer,
    GroupBase<Customer>,
    { page: number }
  > = useCallback(
    async (search, loadedOptions, additional) => {
      const page = additional?.page ?? 1
      const { data } = await api.getSearchCustomers({
        query: search,
        per_page: 10,
        page,
      })
      return {
        options: data.customers,
        hasMore: data.pagination.page < data.pagination.total_pages,
        additional: {
          page: page + 1,
        },
      }
    },
    [api]
  )
  return loadOptions
}
