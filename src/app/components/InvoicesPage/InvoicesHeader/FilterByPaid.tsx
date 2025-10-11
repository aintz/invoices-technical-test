import { Dropdown, Button } from 'react-bootstrap'
import { useContext, useState } from 'react'
import { InvoicesContext } from '../index'
import { X } from 'react-bootstrap-icons'

export default function FilterByPaid() {
  const { setFilter } = useContext(InvoicesContext)
  const [selected, setSelected] = useState<string | null>('Paid')

  function handleSelect(eventKey: string | null) {
    setSelected(eventKey || 'Paid')

    if (eventKey === 'Yes') {
      setFilter((prev: any[]) => {
        const othersFilters = prev.filter((f) => f.field !== 'paid')
        return [
          ...othersFilters,
          { field: 'paid', operator: 'eq', value: true },
        ]
      })
    } else if (eventKey === 'No') {
      setFilter((prev: any[]) => {
        const othersFilters = prev.filter((f) => f.field !== 'paid')
        return [
          ...othersFilters,
          { field: 'paid', operator: 'eq', value: false },
        ]
      })
    } else {
      setFilter((prev: any[]) => prev.filter((f) => f.field !== 'paid'))
    }
  }

  function clearFilter(e: React.MouseEvent) {
    e.stopPropagation()
    setSelected('Paid')
    setFilter((prev: any[]) => prev.filter((f) => f.field !== 'paid'))
  }

  return (
    <Dropdown onSelect={handleSelect}>
      <Dropdown.Toggle
        variant="light"
        id="dropdown-basic"
        className="d-flex align-items-center justify-content-between"
      >
        <span>{selected || 'paid'}</span>

        {selected !== 'Paid' && (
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
