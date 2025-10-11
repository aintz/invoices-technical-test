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
            const othersFilters = prev.filter((f) => f.field === 'customer_id')
            return [
              ...othersFilters,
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
      <AsyncPaginate
        placeholder="Product"
        additional={defaultAdditional}
        loadOptions={productLoadOptions}
        value={product}
        onChange={setProduct}
        isClearable
        getOptionLabel={(option) => option.label}
        getOptionValue={(option) => option.id.toString()}
      />
    </>
  )
}
