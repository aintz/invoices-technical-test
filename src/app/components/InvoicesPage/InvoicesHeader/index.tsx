import { useState } from 'react'
import { Button } from 'react-bootstrap'
import InvoiceModal from './InvoiceModal'
import FilterByCustomer from './FilterByCustomer'
import FilterByProduct from './FilterByProduct'
import { PlusLg } from 'react-bootstrap-icons'
import FilterByFinalized from './FilterByFinalized'
import FilterByPaid from './FilterByPaid'

export default function InvoicesHeader() {
  const [show, setShow] = useState(false)

  const handleClose = () => setShow(false)
  const handleShow = () => setShow(true)

  return (
    <>
      <div className="app-title">
        <h1>Invoice editor</h1>
      </div>
      <div className="header-actions">
        <div className="filter-section">
          <div className="filters-inputs">
            <FilterByCustomer />
            <FilterByProduct />
            <FilterByFinalized />
            <FilterByPaid />
          </div>
          <div className="filter-active-bagdes">
            <span className="badge text-bg-primary">Badges</span>
          </div>
        </div>
        <Button variant="primary" onClick={handleShow}>
          <PlusLg className="me-2" />
          Create new invoice
        </Button>
      </div>

      <InvoiceModal show={show} handleClose={handleClose} />
    </>
  )
}
