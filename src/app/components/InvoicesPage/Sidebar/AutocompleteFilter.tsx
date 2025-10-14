import { useContext, useState, useEffect, useCallback, useRef } from 'react'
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
  const { setFilter, resetCounter } = useContext(InvoicesContext)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const isResetting = useRef(false)

  const [value, setValue] = useState<any>(() => {
    const paramValue = searchParams.get(fieldName)
    if (!paramValue) return null

    const ids = paramValue.split(',')
    const isMulti = ids.length > 1

    return isMulti
      ? ids.map((id) => ({ id, label: id }))
      : { id: ids[0], label: ids[0] }
  })

  const loadOptions = useAutocompleteHook({ value, onChange: setValue })

  const updateFilter = useCallback(
    (selected: any) => {
      if (selected) {
        setFilter((prev) => {
          const others = prev.filter((f) => f.field !== fieldName)

          if (Array.isArray(selected)) {
            const ids = selected.map((item) => item.id)
            return [...others, { field: fieldName, operator: 'in', value: ids }]
          }

          return [
            ...others,
            { field: fieldName, operator: 'eq', value: selected.id },
          ]
        })
      } else {
        setFilter((prev) => prev.filter((f) => f.field !== fieldName))
      }
    },
    [fieldName, setFilter]
  )

  useEffect(() => {
    if (value !== null) {
      updateFilter(value)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (isResetting.current) {
      isResetting.current = false
      return
    }

    const currentUrlValue = searchParams.get(fieldName)

    let currentValueStr = ''
    if (value) {
      if (Array.isArray(value)) {
        currentValueStr = value.map((item) => item.id).join(',')
      } else {
        currentValueStr = String(value.id)
      }
    }

    if (currentUrlValue === currentValueStr) {
      return
    }

    if (!currentUrlValue && !currentValueStr) {
      return
    }

    const params = new URLSearchParams(searchParams)

    if (value) {
      updateFilter(value)

      if (Array.isArray(value)) {
        const ids = value.map((item) => item.id).join(',')
        params.set(fieldName, ids)
      } else {
        params.set(fieldName, String(value.id))
      }
    } else {
      updateFilter(null)
      params.delete(fieldName)
    }

    params.set('page', '1')
    navigate(`/?${params.toString()}`, { replace: false })
  }, [value, fieldName, navigate, searchParams, updateFilter])

  useEffect(() => {
    if (resetCounter > 0) {
      isResetting.current = true
      setValue(null)
      updateFilter(null)
    }
  }, [resetCounter, updateFilter])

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
