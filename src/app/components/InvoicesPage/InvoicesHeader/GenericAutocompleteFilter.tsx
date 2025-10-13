import { useContext, useState, useEffect } from 'react'
import { InvoicesContext } from '../index'
import { AsyncPaginate } from 'react-select-async-paginate'
import { useNavigate } from 'react-router-dom'

interface AutocompleteFilterConfig {
  fieldName: string
  placeholder: string
  useAutocompleteHook: (props: {
    value: any
    onChange: (value: any) => void
  }) => any
  getOptionLabel: (option: any) => string
  getOptionValue: (option: any) => string
}

export default function GenericAutocompleteFilter({
  fieldName,
  placeholder,
  useAutocompleteHook,
  getOptionLabel,
  getOptionValue,
}: AutocompleteFilterConfig) {
  const { setFilter } = useContext(InvoicesContext)
  const [value, setValue] = useState(null)
  const loadOptions = useAutocompleteHook({ value: null, onChange: () => {} })
  const navigate = useNavigate()

  useEffect(() => {
    if (value) {
      setFilter((prev) => {
        const othersFilters = prev.filter((f) => f.field !== fieldName)
        return [
          ...othersFilters,
          // NOTE: This is a workaround to avoid the type error
          // TODO: Fix this by creating a generic type for the value
          { field: fieldName, operator: 'eq', value: (value as any).id },
        ]
      })
    } else {
      setFilter((prev) => prev.filter((f) => f.field !== fieldName))
    }
    navigate('/?page=1')
  }, [value, setFilter, fieldName, navigate])

  return (
    <AsyncPaginate
      isMulti={fieldName === 'product_id'}
      placeholder={placeholder}
      additional={{ page: 1 }}
      value={value}
      onChange={setValue}
      loadOptions={loadOptions}
      isClearable
      getOptionLabel={getOptionLabel}
      getOptionValue={getOptionValue}
    />
  )
}
