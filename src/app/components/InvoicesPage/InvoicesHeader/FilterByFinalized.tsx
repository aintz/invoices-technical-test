import { Dropdown, Button } from 'react-bootstrap'
import { useContext, useState } from 'react'
import { InvoicesContext } from '../index'
import { X } from 'react-bootstrap-icons'

export default function FilterByFinalized() {
  const { setFilter } = useContext(InvoicesContext)
  const [selected, setSelected] = useState<string | null>('Finalized')

  function handleSelect(eventKey: string | null) {
    setSelected(eventKey || 'Finalized')

    if (eventKey === 'Yes') {
      setFilter((prev: any[]) => {
        const othersFilters = prev.filter((f) => f.field !== 'finalized')
        return [
          ...othersFilters,
          { field: 'finalized', operator: 'eq', value: true },
        ]
      })
    } else if (eventKey === 'No') {
      setFilter((prev: any[]) => {
        const othersFilters = prev.filter((f) => f.field !== 'finalized')
        return [
          ...othersFilters,
          { field: 'finalized', operator: 'eq', value: false },
        ]
      })
    } else {
      setFilter((prev: any[]) => prev.filter((f) => f.field !== 'finalized'))
    }
  }

  function clearFilter(e: React.MouseEvent) {
    e.stopPropagation()
    setSelected('Finalized')
    setFilter((prev: any[]) => prev.filter((f) => f.field !== 'finalized'))
  }

  console.log('selected', selected)
  return (
    <Dropdown onSelect={handleSelect}>
      <Dropdown.Toggle
        variant="light"
        id="dropdown-basic"
        className="d-flex align-items-center justify-content-between"
      >
        <span>{selected || 'Finalized'}</span>

        {selected !== 'Finalized' && (
          <span onClick={clearFilter}>
            {' '}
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
