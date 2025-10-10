import { useContext, useState, useEffect } from 'react'
import { InvoicesContext } from '../index'
import useProductAutocomplete from 'app/api/hooks/useProductAutocomplete'
import { AsyncPaginate } from 'react-select-async-paginate'
import type { Product } from 'types'

export default function FilterByProduct() {
  const { setFilter } = useContext(InvoicesContext)

  const defaultAdditional = { page: 1 }

  const [product, setProduct] = useState<Product | null>(null)

  const productLoadOptions = useProductAutocomplete({
    value: null,
    onChange: () => {},
  })
  useEffect(() => {
    if (product) {
      setFilter(
        (prev: { value: any; filter: (arg0: (f: any) => boolean) => any }) => {
          if (!Object.keys(prev).length) {
            return [{ field: 'product_id', operator: 'eq', value: product.id }]
          } else {
            const customerFilters = prev.filter(
              (f) => f.field === 'customer_id'
            )
            return [
              ...customerFilters,
              { field: 'product_id', operator: 'eq', value: product.id },
            ]
          }
        }
      )
    } else {
      setFilter([])
    }
  }, [product, setFilter])

  return (
    <>
      <div className="filter-by-customer">FilterByProduct</div>

      <AsyncPaginate
        placeholder="Search a product"
        additional={defaultAdditional}
        loadOptions={productLoadOptions}
        value={product}
        onChange={setProduct}
        getOptionLabel={(option) => option.label}
        getOptionValue={(option) => option.id.toString()}
      />
    </>
  )
}
