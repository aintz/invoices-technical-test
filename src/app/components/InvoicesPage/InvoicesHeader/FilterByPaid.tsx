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
    setSelected(null)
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

        {selected && (
          <Button
            variant="link"
            size="sm"
            className="p-0 ms-2 text-muted"
            onClick={clearFilter}
            title="Clear filter"
          >
            <X size={16} />
          </Button>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu>
        <Dropdown.Item eventKey="Yes">Yes</Dropdown.Item>
        <Dropdown.Item eventKey="No">No</Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  )
}
