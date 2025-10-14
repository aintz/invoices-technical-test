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
  const { setFilter } = useContext(InvoicesContext)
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

  useEffect(() => {
    setSelectedValue(defaultValue !== undefined ? defaultValue : allOptionValue)
  }, [defaultValue, allOptionValue])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const stringValue = e.currentTarget.value

    const option = options.find((opt) => String(opt.value) === stringValue)
    const parsedValue = option ? option.value : undefined
    const parameter = parsedValue !== undefined ? String(parsedValue) : ''

    setSelectedValue(parsedValue)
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
