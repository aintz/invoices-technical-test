import { useContext, useState } from 'react'
import { InvoicesContext } from '../index'
import { Form } from 'react-bootstrap'
import { useNavigate, useSearchParams } from 'react-router-dom'

interface BooleanFilterConfig {
  fieldName: string
  displayName: string
}

export default function ToggleFilter({
  fieldName,
  displayName,
}: BooleanFilterConfig) {
  const { setFilter } = useContext(InvoicesContext)
  const [isChecked, setIsChecked] = useState<boolean>(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const params = new URLSearchParams(searchParams)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked
    setIsChecked(checked)

    setFilter((prev) => {
      if (checked) {
        const othersFilters = prev.filter((f) => f.field !== fieldName)
        params.set(fieldName, 'true')
        return [
          ...othersFilters,
          { field: fieldName, operator: 'eq', value: true },
        ]
      } else {
        params.set(fieldName, 'false')
        return prev.filter((f) => f.field !== fieldName)
      }
    })
    params.set('page', '1')
    navigate(`/?${params.toString()}`)
  }

  return (
    <Form.Group className="d-flex justify-content-between align-items-center mb-3">
      <Form.Label className="mb-0">{displayName}</Form.Label>
      <Form.Check
        type="switch"
        id={`switch-${fieldName}`}
        checked={isChecked}
        onChange={handleChange}
        className="m-0"
      />
    </Form.Group>
  )
}
