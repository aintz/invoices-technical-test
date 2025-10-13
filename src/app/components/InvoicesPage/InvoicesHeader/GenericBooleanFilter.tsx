import { useContext, useState } from 'react'
import { InvoicesContext } from '../index'
import { Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

interface BooleanFilterConfig {
  fieldName: string
  displayName: string
}

export default function GenericBooleanFilter({
  fieldName,
  displayName,
}: BooleanFilterConfig) {
  const { setFilter } = useContext(InvoicesContext)
  const [isChecked, setIsChecked] = useState<boolean>(false)
  const navigate = useNavigate()

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const checked = e.target.checked
    setIsChecked(checked)
    navigate('/?page=1')

    if (checked) {
      setFilter((prev) => {
        const othersFilters = prev.filter((f) => f.field !== fieldName)
        return [
          ...othersFilters,
          { field: fieldName, operator: 'eq', value: true },
        ]
      })
    } else {
      setFilter((prev) => prev.filter((f) => f.field !== fieldName))
    }
  }

  return (
    <Form.Check
      type="checkbox"
      label={displayName}
      checked={isChecked}
      onChange={handleChange}
    />
  )
}
