import { useState } from 'react'
import { Customer, Product } from 'types'
import CustomerAutocomplete from 'app/components/CustomerAutocomplete'
import ProductAutocomplete from 'app/components/ProductAutocomplete'
import { Button } from 'react-bootstrap'
import InvoiceModal from './InvoiceModal'
import FilterByCustomer from './FilterByCustomer'
import FilterByProduct from './FilterByProduct'

export default function InvoicesHeader() {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [product, setProduct] = useState<Product | null>(null)

  const [show, setShow] = useState(false)

  const handleClose = () => setShow(false)
  const handleShow = () => setShow(true)

  return (
    <>
      <div className="mb-3">
        <CustomerAutocomplete value={customer} onChange={setCustomer} />
      </div>
      <div className="mb-5">
        <ProductAutocomplete value={product} onChange={setProduct} />
      </div>

      <FilterByCustomer />
      <FilterByProduct />
      <Button variant="primary" onClick={handleShow}>
        Create new invoice
      </Button>
      <InvoiceModal show={show} handleClose={handleClose} />
    </>
  )
}
