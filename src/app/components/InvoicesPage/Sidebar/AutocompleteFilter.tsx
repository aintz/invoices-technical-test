import { useContext, useState, useEffect } from 'react'
import { InvoicesContext } from '../index'
import { AsyncPaginate } from 'react-select-async-paginate'
import { useNavigate, useSearchParams } from 'react-router-dom'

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

export default function AutocompleteFilter({
  fieldName,
  placeholder,
  useAutocompleteHook,
  getOptionLabel,
  getOptionValue,
}: AutocompleteFilterConfig) {
  const { setFilter } = useContext(InvoicesContext)
  const [value, setValue] = useState<any>(null)
  const loadOptions = useAutocompleteHook({ value, onChange: setValue })
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const params = new URLSearchParams(searchParams)

  useEffect(() => {
    if (value) {
      setFilter((prev) => {
        const othersFilters = prev.filter((f) => f.field !== fieldName)

        if (Array.isArray(value)) {
          const ids = value.map((item) => item.id)
          return [
            ...othersFilters,
            { field: fieldName, operator: 'in', value: ids },
          ]
        }

        return [
          ...othersFilters,
          { field: fieldName, operator: 'eq', value: value.id },
        ]
      })

      if (Array.isArray(value)) {
        const ids = value.map((item) => item.id).join(',')
        params.set(fieldName, ids)
      } else {
        params.set(fieldName, String(value.id))
      }
    } else {
      setFilter((prev) => prev.filter((f) => f.field !== fieldName))
      params.delete(fieldName)
    }

    params.set('page', '1')
    navigate(`/?${params.toString()}`)
  }, [value, setFilter, fieldName, navigate])

  return (
    <AsyncPaginate
      isMulti
      placeholder={placeholder}
      additional={{ page: 1 }}
      value={value}
      onChange={setValue}
      loadOptions={loadOptions}
      isClearable={false}
      getOptionLabel={getOptionLabel}
      getOptionValue={getOptionValue}
    />
  )
}
