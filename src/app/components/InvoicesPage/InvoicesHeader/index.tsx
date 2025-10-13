import { useState } from 'react'
import { Button } from 'react-bootstrap'
import InvoiceModal from './InvoiceModal'
import { PlusLg } from 'react-bootstrap-icons'
// TODO: Remove the generic name, make it more specific
import GenericAutocompleteFilter from './GenericAutocompleteFilter'
import GenericBooleanFilter from './GenericBooleanFilter'
import GenericRadioFilter from './GenericRadioFilter'
import useCustomerAutocomplete from 'app/api/hooks/useCustomerAutocomplete'
import useProductAutocomplete from 'app/api/hooks/useProductAutocomplete'

export default function InvoicesHeader() {
  const [show, setShow] = useState(false)

  const handleClose = () => setShow(false)
  const handleShow = () => setShow(true)

  return (
    <>
      <div className="app-title">
        <h1>Invoice editor</h1>
        <Button variant="primary" onClick={handleShow}>
          <PlusLg className="me-2" />
          Create new invoice
        </Button>
      </div>
      <div className="header-actions">
        <div className="filter-section">
          <div className="filters-inputs">
            <GenericAutocompleteFilter
              fieldName="customer_id"
              placeholder="Search a customer"
              useAutocompleteHook={useCustomerAutocomplete}
              getOptionLabel={(option) =>
                `${option.first_name} ${option.last_name}`
              }
              getOptionValue={(option) => option.id.toString()}
            />
            <GenericAutocompleteFilter
              fieldName="product_id"
              placeholder="Product"
              useAutocompleteHook={useProductAutocomplete}
              getOptionLabel={(option) => option.label}
              getOptionValue={(option) => option.id.toString()}
            />
            <GenericBooleanFilter
              fieldName="finalized"
              displayName="Finalized"
            />

            <GenericRadioFilter
              fieldName="paid"
              displayName="Paid"
              options={[
                { label: 'All', value: '' },
                { label: 'Yes', value: true },
                { label: 'No', value: false },
              ]}
            />
          </div>
        </div>
      </div>

      <InvoiceModal show={show} handleClose={handleClose} />
    </>
  )
}
