import { useContext, useState, useEffect, useCallback, useRef } from 'react'
import { InvoicesContext } from '../index'
import { ButtonGroup, ToggleButton } from 'react-bootstrap'
import { useNavigate, useSearchParams } from 'react-router-dom'

interface RadioOption {
  label: string
  value: string | number | boolean
}

interface RadioFilterConfig {
  fieldName: string
  displayName: string
  options: RadioOption[]
  defaultValue?: string | number | boolean
}

export default function RadioFilter({
  fieldName,
  displayName,
  options,
  defaultValue,
}: RadioFilterConfig) {
  const { setFilter, resetCounter } = useContext(InvoicesContext)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const isResetting = useRef(false)

  const [selectedValue, setSelectedValue] = useState<string>(() => {
    const paramValue = searchParams.get(fieldName)
    return paramValue ? String(paramValue) : ''
  })

  const updateFilter = useCallback(
    (value: string) => {
      if (value !== '') {
        setFilter((prev) => {
          const othersFilters = prev.filter(
            (filter) => filter.field !== fieldName
          )
          return [
            ...othersFilters,
            { field: fieldName, operator: 'eq', value: value },
          ]
        })
      } else {
        setFilter((prev) => prev.filter((filter) => filter.field !== fieldName))
      }
    },
    [fieldName, setFilter]
  )

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const stringValue = e.currentTarget.value
    const parsedValue = String(stringValue)
    setSelectedValue(parsedValue)
  }

  useEffect(() => {
    if (selectedValue !== '') {
      updateFilter(selectedValue)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (isResetting.current) {
      isResetting.current = false
      return
    }

    const currentUrlValue = searchParams.get(fieldName)

    if (currentUrlValue === selectedValue) {
      return
    }

    if (!currentUrlValue && !selectedValue) {
      return
    }

    const params = new URLSearchParams(searchParams)

    updateFilter(selectedValue)

    if (selectedValue !== '') {
      params.set(fieldName, selectedValue)
    } else {
      params.delete(fieldName)
    }

    params.set('page', '1')
    navigate(`/?${params.toString()}`, { replace: false })
  }, [selectedValue, fieldName, navigate, searchParams, updateFilter])

  useEffect(() => {
    if (resetCounter > 0) {
      isResetting.current = true
      setSelectedValue('')
      updateFilter('')
    }
  }, [resetCounter, updateFilter])
  return (
    <div>
      <ButtonGroup className="segmented-control-group">
        {options.map((option, index) => (
          <ToggleButton
            key={index}
            id={`${fieldName}-${index}`}
            type="radio"
            name={fieldName}
            value={String(option.value)}
            checked={selectedValue === String(option.value)}
            onChange={handleChange}
            className="segmented-control-button"
          >
            {option.label}
          </ToggleButton>
        ))}
      </ButtonGroup>
    </div>
  )
}
