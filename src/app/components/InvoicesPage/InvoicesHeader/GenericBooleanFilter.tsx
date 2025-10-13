import { useContext, useState } from 'react'
import { InvoicesContext } from '../index'
import { Dropdown } from 'react-bootstrap'
import { X } from 'react-bootstrap-icons'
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
  const [selected, setSelected] = useState<string | null>(displayName)
  const navigate = useNavigate()

  function handleSelect(eventKey: string | null) {
    setSelected(eventKey || displayName)
    navigate('/?page=1')

    if (eventKey === 'Yes') {
      setFilter((prev) => {
        const othersFilters = prev.filter((f) => f.field !== fieldName)
        return [
          ...othersFilters,
          { field: fieldName, operator: 'eq', value: true },
        ]
      })
    } else if (eventKey === 'No') {
      setFilter((prev) => {
        const othersFilters = prev.filter((f) => f.field !== fieldName)
        return [
          ...othersFilters,
          { field: fieldName, operator: 'eq', value: false },
        ]
      })
    } else {
      setFilter((prev) => prev.filter((f) => f.field !== fieldName))
    }
  }

  function clearFilter(e: React.MouseEvent) {
    e.stopPropagation()
    setSelected(displayName)
    setFilter((prev) => prev.filter((f) => f.field !== fieldName))
  }

  return (
    <Dropdown onSelect={handleSelect}>
      <Dropdown.Toggle
        variant="light"
        className="d-flex align-items-center justify-content-between"
      >
        <span>{selected || displayName}</span>
        {selected !== displayName && (
          <span onClick={clearFilter}>
            <X size={16} />
          </span>
        )}
      </Dropdown.Toggle>
      <Dropdown.Menu>
        <Dropdown.Item eventKey="Yes">Yes</Dropdown.Item>
        <Dropdown.Item eventKey="No">No</Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  )
}
