import { useContext, useState } from 'react'
import { InvoicesContext } from '../index'
import { Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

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

export default function GenericRadioFilter({
  fieldName,
  displayName,
  options,
  defaultValue,
}: RadioFilterConfig) {
  const { setFilter } = useContext(InvoicesContext)
  const [selectedValue, setSelectedValue] = useState<
    string | number | boolean | undefined
  >(defaultValue)
  const navigate = useNavigate()

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value
    // Parse the value to its original type
    let parsedValue: string | number | boolean = value
    if (value === 'true') {
      parsedValue = true
    } else if (value === 'false') {
      parsedValue = false
    } else if (!isNaN(Number(value))) {
      parsedValue = ''
    }

    setSelectedValue(parsedValue)
    navigate('/?page=1')

    if (parsedValue !== undefined && parsedValue !== '') {
      setFilter((prev) => {
        const othersFilters = prev.filter((f) => f.field !== fieldName)
        return [
          ...othersFilters,
          { field: fieldName, operator: 'eq', value: parsedValue },
        ]
      })
    } else {
      setFilter((prev) => prev.filter((f) => f.field !== fieldName))
    }
  }

  return (
    <div>
      <Form.Label>{displayName}</Form.Label>
      {options.map((option, index) => (
        <Form.Check
          key={index}
          type="radio"
          label={option.label}
          name={fieldName}
          value={String(option.value)}
          checked={selectedValue === option.value}
          onChange={handleChange}
        />
      ))}
    </div>
  )
}
