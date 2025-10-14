import { useContext, useState, useEffect } from 'react'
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
  const params = new URLSearchParams(searchParams)

  const allOption = options.find(
    (opt) =>
      opt.label.toLowerCase() === 'all' || opt.label.toLowerCase() === 'any'
  )
  const allOptionValue = allOption?.value

  const initialValue =
    defaultValue !== undefined ? defaultValue : allOptionValue

  const [selectedValue, setSelectedValue] = useState<
    string | number | boolean | undefined
  >(initialValue)

  const parseValue = (stringValue: string) => {
    const option = options.find((opt) => String(opt.value) === stringValue)
    return option ? option.value : undefined
  }

  const updateFilter = (parsedValue: string | number | boolean | undefined) => {
    if (
      parsedValue !== undefined &&
      parsedValue !== '' &&
      parsedValue !== allOptionValue
    ) {
      setFilter((prev) => {
        const othersFilters = prev.filter((f) => f.field !== fieldName)
        return [
          ...othersFilters,
          { field: fieldName, operator: 'eq', value: parsedValue! },
        ]
      })
    } else {
      setFilter((prev) => prev.filter((f) => f.field !== fieldName))
    }
  }

  useEffect(() => {
    const paramValue = params.get(fieldName)

    if (paramValue !== null) {
      const parsedValue = parseValue(paramValue)
      setSelectedValue(parsedValue)
      updateFilter(parsedValue)
    } else {
      setSelectedValue(allOptionValue)
      setFilter((prev) => prev.filter((f) => f.field !== fieldName))
    }
  }, [])

  useEffect(() => {
    setSelectedValue(defaultValue !== undefined ? defaultValue : allOptionValue)
  }, [defaultValue, allOptionValue])

  useEffect(() => {
    setSelectedValue(initialValue)
  }, [resetCounter])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const stringValue = e.currentTarget.value
    const parsedValue = parseValue(stringValue)
    const parameter = parsedValue !== undefined ? String(parsedValue) : ''

    setSelectedValue(parsedValue)
    updateFilter(parsedValue)

    if (parameter) {
      params.set(fieldName, parameter)
    } else {
      params.delete(fieldName)
    }
    params.set('page', '1')
    navigate(`/?${params.toString()}`)
  }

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
            checked={selectedValue === option.value}
            onChange={handleChange}
            className={
              option.value === allOptionValue
                ? 'segmented-control-any'
                : 'segmented-control-button'
            }
          >
            {option.label}
          </ToggleButton>
        ))}
      </ButtonGroup>
    </div>
  )
}
