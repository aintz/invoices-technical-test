import { useState } from 'react'
import { Modal, Button, Form } from 'react-bootstrap'
import useCreateInvoice from 'app/api/hooks/useCreateInvoice'

export default function InvoiceModal({
  show,
  handleClose,
}: {
  show: boolean
  handleClose: () => void
}) {
  const createInvoice = useCreateInvoice()

  const [form, setForm] = useState({
    customer_id: '',
    finalized: false,
    paid: false,
    date: '',
    deadline: '',
    invoice_lines_attributes: [{ product_id: '', quantity: '' }],
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleLineChange = (index: number, field: string, value: string) => {
    setForm((prev) => {
      const newLines = [...prev.invoice_lines_attributes]
      newLines[index] = { ...newLines[index], [field]: value }
      return { ...prev, invoice_lines_attributes: newLines }
    })
  }

  const handleAddLine = () => {
    setForm((prev) => ({
      ...prev,
      invoice_lines_attributes: [
        ...prev.invoice_lines_attributes,
        { product_id: '', quantity: '' },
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
        customer_id: Number(form.customer_id),
        invoice_lines_attributes: form.invoice_lines_attributes.map((line) => ({
          product_id: Number(line.product_id),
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

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Create New Invoice</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Customer ID</Form.Label>
            <Form.Control
              type="text"
              name="customer_id"
              value={form.customer_id}
              onChange={handleChange}
              placeholder="Enter customer ID"
              required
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
              <Form.Control
                type="text"
                placeholder="Product ID"
                value={line.product_id}
                onChange={(e) =>
                  handleLineChange(index, 'product_id', e.target.value)
                }
                required
              />
              <Form.Control
                type="number"
                placeholder="Quantity"
                value={line.quantity}
                onChange={(e) =>
                  handleLineChange(index, 'quantity', e.target.value)
                }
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
