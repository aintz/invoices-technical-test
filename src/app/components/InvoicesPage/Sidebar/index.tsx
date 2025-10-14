import { Col } from 'react-bootstrap'
import useCustomerAutocomplete from 'app/api/hooks/useCustomerAutocomplete'
import useProductAutocomplete from 'app/api/hooks/useProductAutocomplete'
import AutocompleteFilter from './AutocompleteFilter'
import RadioFilter from './RadioFilter'
import ResetFilters from './ResetFilters'
import DateFilter from './DateFilter'

export default function Sidebar() {
  return (
    <Col xs="auto" className="p-4 filter-column">
      <div className="sidebar-logo pb-4 mb-4 border-bottom">
        <div className="logo"></div>
        <span>Invoice Editor</span>
      </div>

      <div className="filters-header">
        <h4 className="">Filter</h4>
        <ResetFilters />
      </div>

      <div className="filter-container mt-4">
        <div className="filter-input mb-4">
          <p>Customer</p>
          <AutocompleteFilter
            fieldName="customer_id"
            placeholder="Search a customer"
            useAutocompleteHook={useCustomerAutocomplete}
            getOptionLabel={(option) =>
              `${option.first_name} ${option.last_name}`
            }
            getOptionValue={(option) => option.id.toString()}
          />
        </div>
        <div className="filter-input mb-4">
          <p>Products</p>
          <AutocompleteFilter
            fieldName="product_id"
            placeholder="Product"
            useAutocompleteHook={useProductAutocomplete}
            getOptionLabel={(option) => option.label}
            getOptionValue={(option) => option.id.toString()}
          />
        </div>

        <div className="filter-input mb-4">
          <p>Payment status</p>
          <RadioFilter
            defaultValue=""
            fieldName="paid"
            displayName="Paid"
            options={[
              { label: 'All', value: '' },
              { label: 'Paid', value: true },
              { label: 'Unpaid', value: false },
            ]}
          />
        </div>
        <div className="filter-input mb-4">
          <p>Finalized</p>
          <RadioFilter
            defaultValue=""
            fieldName="finalized"
            displayName="finalized"
            options={[
              { label: 'All', value: '' },
              { label: 'Finalized', value: true },
              { label: 'Draft', value: false },
            ]}
          />
        </div>
        <div className="filter-input mb-4">
          <DateFilter fieldName="date" displayName="Invoice Date" />
        </div>
        <div className="filter-input mb-4">
          <DateFilter fieldName="deadline" displayName="Deadline" />
        </div>
      </div>
    </Col>
  )
}
