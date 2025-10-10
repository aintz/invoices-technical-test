import { useContext, useState, useEffect } from 'react'
import { InvoicesContext } from '../index'
import useCustomerAutocomplete from 'app/api/hooks/useCustomerAutocomplete'
import { AsyncPaginate } from 'react-select-async-paginate'
import type { Customer } from 'types'

export default function FilterByCustomer() {
  const { setFilter } = useContext(InvoicesContext)

  const defaultAdditional = { page: 1 }
  const [customer, setCustomer] = useState<Customer | null>(null)
  const customerLoadOptions = useCustomerAutocomplete({
    value: null,
    onChange: () => {},
  })

  useEffect(() => {
    if (customer) {
      setFilter(
        (prev: { value: any; filter: (arg0: (f: any) => boolean) => any }) => {
          if (!Object.keys(prev).length) {
            return [
              { field: 'customer_id', operator: 'eq', value: customer.id },
            ]
          } else {
            const customerFilters = prev.filter((f) => f.field === 'product_id')
            return [
              ...customerFilters,
              { field: 'customer_id', operator: 'eq', value: customer.id },
            ]
          }
        }
      )
    } else {
      setFilter([])
    }
  }, [customer, setFilter])
  return (
    <>
      <div className="filter-by-customer">FilterByCustomer</div>
      <AsyncPaginate
        placeholder="Search a customer"
        additional={defaultAdditional}
        value={customer}
        onChange={setCustomer}
        loadOptions={customerLoadOptions}
        getOptionLabel={(option) => `${option.first_name} ${option.last_name}`}
        getOptionValue={(option) => option.id.toString()}
      />
    </>
  )
}
