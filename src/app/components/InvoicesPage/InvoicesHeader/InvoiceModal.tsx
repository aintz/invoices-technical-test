import { useState } from 'react'
import { Modal, Button, Form } from 'react-bootstrap'
import useCreateInvoice from 'app/api/hooks/useCreateInvoice'
import useCustomerAutocomplete from 'app/api/hooks/useCustomerAutocomplete'
import { AsyncPaginate } from 'react-select-async-paginate'
import { Customer } from 'types'
import useProductAutocomplete from 'app/api/hooks/useProductAutocomplete'

export default function InvoiceModal({
  show,
  handleClose,
}: {
  show: boolean
  handleClose: () => void
}) {
  const createInvoice = useCreateInvoice()

  type InvoiceLine = {
    product: Product | null
    quantity: number | null
  }

  type typeForm = {
    customer_id: string
    finalized: boolean
    paid: boolean
    date: string
    deadline: string
    invoice_lines_attributes: InvoiceLine[]
  }

  const [form, setForm] = useState<typeForm>({
    customer_id: '',
    finalized: false,
    paid: false,
    date: '',
    deadline: '',
    invoice_lines_attributes: [{ product: null, quantity: null }],
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleProductChange = (index: number, product: Product | null) => {
    setForm((prev) => {
      const newLines = [...prev.invoice_lines_attributes]
      newLines[index] = { ...newLines[index], product }
      return { ...prev, invoice_lines_attributes: newLines }
    })
  }

  const handleQuantityChange = (index: number, value: string) => {
    setForm((prev) => {
      const newLines = [...prev.invoice_lines_attributes]
      newLines[index] = { ...newLines[index], quantity: Number(value) }
      return { ...prev, invoice_lines_attributes: newLines }
    })
  }

  const handleAddLine = () => {
    setForm((prev) => ({
      ...prev,
      invoice_lines_attributes: [
        ...prev.invoice_lines_attributes,
        { product: null, quantity: null },
      ],
    }))
  }

  const handleRemoveLine = (index: number) => {
    setForm((prev) => ({
      ...prev,
      invoice_lines_attributes: prev.invoice_lines_attributes.filter(
        (_, i) => i !== index
      ),
    }))
  }

  const handleSubmit = async () => {
    const payload = {
      invoice: {
        ...form,
        customer_id: Number(customer?.id),
        invoice_lines_attributes: form.invoice_lines_attributes.map((line) => ({
          product_id: Number(line.product?.id),
          quantity: Number(line.quantity),
        })),
      },
    }
    console.log('payload', payload)
    try {
      await createInvoice.mutateAsync(payload)
      handleClose()
    } catch (err) {
      console.error('Error creating invoice:', err)
    }
  }

  const customerLoadOptions = useCustomerAutocomplete({
    value: null,
    onChange: () => {},
  })

  const productLoadOptions = useProductAutocomplete({
    value: null,
    onChange: () => {},
  })

  const defaultAdditional = { page: 1 }
  const [customer, setCustomer] = useState<Customer | null>(null)

  type Product = {
    id: number
    label: string
    vat_rate: string
    unit: string
    unit_price: string
    unit_price_without_tax: string
    unit_tax: string
  }

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Create New Invoice</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Customer</Form.Label>
            <AsyncPaginate
              placeholder="Search a customer"
              additional={defaultAdditional}
              value={customer}
              onChange={setCustomer}
              loadOptions={customerLoadOptions}
              getOptionLabel={(option) =>
                `${option.first_name} ${option.last_name}`
              }
              getOptionValue={(option) => option.id.toString()}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Date</Form.Label>
            <Form.Control
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Deadline</Form.Label>
            <Form.Control
              type="date"
              name="deadline"
              value={form.deadline}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Check
            type="checkbox"
            label="Finalized"
            name="finalized"
            checked={form.finalized}
            onChange={handleChange}
            className="mb-2"
            required
          />

          <Form.Check
            type="checkbox"
            label="Paid"
            name="paid"
            checked={form.paid}
            onChange={handleChange}
            className="mb-3"
            required
          />

          <hr />
          <h5>Invoice Lines</h5>

          {form.invoice_lines_attributes.map((line, index) => (
            <div key={index} className="d-flex align-items-center gap-2 mb-2">
              <Form.Group className="mb-3 flex-grow-1">
                <Form.Label>Product</Form.Label>
                <AsyncPaginate
                  placeholder="Search a product"
                  additional={defaultAdditional}
                  loadOptions={productLoadOptions}
                  value={line.product as any}
                  onChange={(product) =>
                    handleProductChange(index, product as Product)
                  }
                  getOptionLabel={(option) => option.label}
                  getOptionValue={(option) => option.id.toString()}
                />
              </Form.Group>

              <Form.Control
                type="number"
                placeholder="Quantity"
                value={line.quantity ?? ''}
                onChange={(e) => handleQuantityChange(index, e.target.value)}
                required
              />
              <Button
                variant="outline-danger"
                onClick={() => handleRemoveLine(index)}
              >
                ×
              </Button>
            </div>
          ))}

          <Button
            variant="outline-primary"
            className="mt-2"
            onClick={handleAddLine}
          >
            + Add Line
          </Button>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={createInvoice.isPending}
        >
          {createInvoice.isPending ? 'Saving...' : 'Save Invoice'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
