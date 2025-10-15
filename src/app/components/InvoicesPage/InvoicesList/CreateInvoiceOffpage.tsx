import React, { useState, useEffect } from 'react'
import { Offcanvas, Button, Form } from 'react-bootstrap'
import { AsyncPaginate } from 'react-select-async-paginate'
import useCreateInvoice from 'app/api/hooks/useCreateInvoice'
import useCustomerAutocomplete from 'app/api/hooks/useCustomerAutocomplete'
import useProductAutocomplete from 'app/api/hooks/useProductAutocomplete'
import { ChevronDoubleRight } from 'react-bootstrap-icons'
import { Customer, Product } from 'types'
import type { InvoiceForm } from 'app/utils/types/custom'

type Props = {
  show: boolean
  handleClose: () => void
}

export default function CreateInvoiceOffpage({ show, handleClose }: Props) {
  const createInvoice = useCreateInvoice()
  const [validated, setValidated] = useState(false)
  const [submitError, setSubmitError] = useState<any | null>(null)
  const [customer, setCustomer] = useState<Customer | null>(null)

  const [form, setForm] = useState<InvoiceForm>({
    finalized: false,
    paid: false,
    date: '',
    deadline: '',
    invoice_lines_attributes: [{ product: null, quantity: null }],
  })

  const customerLoadOptions = useCustomerAutocomplete({
    value: null,
    onChange: () => {},
  })

  const productLoadOptions = useProductAutocomplete({
    value: null,
    onChange: () => {},
  })

  const defaultAdditional = { page: 1 }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target

    if (type === 'checkbox') {
      const target = e.target as HTMLInputElement
      setForm((prev) => ({
        ...prev,
        [name]: target.checked,
      }))
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }))
    }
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

  const [customDeadlineMessage, setCustomDeadlineMessage] = useState<
    string | null
  >(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.stopPropagation()

    const formElement = event.currentTarget
    const formData = new FormData(formElement)

    const deadline = formData.get('deadline')
    const date = formData.get('date')

    //NOTE: Try to improve this validation

    if (date && deadline) {
      const dateValue = new Date(date as string)
      const deadlineValue = new Date(deadline as string)

      const deadlineInput = formElement.elements.namedItem(
        'deadline'
      ) as HTMLInputElement
      if (dateValue > deadlineValue) {
        deadlineInput.setCustomValidity(
          'Deadline cannot be earlier than invoice date.'
        )
        setCustomDeadlineMessage(
          'Deadline cannot be earlier than invoice date.'
        )
      } else {
        deadlineInput.setCustomValidity('')
        setCustomDeadlineMessage(null)
      }
    }

    if (!formElement.checkValidity() || !customer) {
      setValidated(true)
      return
    }

    setValidated(true)
    setSubmitError(null)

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

    try {
      await createInvoice.mutateAsync(payload)
      handleModalClose()
    } catch (err) {
      setSubmitError(err)
    }
  }

  const resetForm = () => {
    setForm({
      finalized: false,
      paid: false,
      date: '',
      deadline: '',
      invoice_lines_attributes: [{ product: null, quantity: null }],
    })
    setCustomer(null)
    setSubmitError(null)
    setValidated(false)
  }

  const handleModalClose = () => {
    resetForm()
    handleClose()
  }

  useEffect(() => {
    if (!show) resetForm()
  }, [show])

  return (
    <Offcanvas
      show={show}
      onHide={handleModalClose}
      placement="end"
      backdrop={true}
      scroll={true}
    >
      <Offcanvas.Header className="p-3 d-flex off-header" closeButton={false}>
        <Offcanvas.Title className="mb-0">Create New Invoice</Offcanvas.Title>
        <div className="d-flex">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleModalClose}
            className="me-3 p-1 border-0"
            style={{ background: 'transparent' }}
            aria-label="close-offpage"
          >
            <ChevronDoubleRight size={18} />
          </Button>
        </div>
      </Offcanvas.Header>

      <Offcanvas.Body>
        {submitError && (
          <div
            className="alert alert-danger alert-dismissible fade show"
            role="alert"
          >
            {submitError.message || 'Error creating invoice, please try again'}
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setSubmitError(null)}
            ></button>
          </div>
        )}

        <Form noValidate validated={validated} onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="customer">Customer *</Form.Label>
            <AsyncPaginate
              inputId="customer"
              placeholder="Search a customer"
              additional={defaultAdditional}
              value={customer}
              onChange={(value) => setCustomer(value)}
              loadOptions={customerLoadOptions}
              getOptionLabel={(option) =>
                `${option.first_name} ${option.last_name}`
              }
              getOptionValue={(option) => option.id.toString()}
              styles={{
                control: (base) => ({
                  ...base,
                  borderColor:
                    validated && !customer ? '#dc3545' : base.borderColor,
                  '&:hover': {
                    borderColor:
                      validated && !customer ? '#dc3545' : base.borderColor,
                  },
                }),
              }}
            />
            {validated && !customer && (
              <Form.Text className="text-danger">
                Please select a customer
              </Form.Text>
            )}
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="date">Date *</Form.Label>
            <Form.Control
              id="date"
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
            <Form.Control.Feedback type="invalid">
              Please select a date
            </Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="deadline">Deadline *</Form.Label>
            <Form.Control
              id="deadline"
              type="date"
              name="deadline"
              value={form.deadline}
              min={form.date}
              onChange={handleChange}
              required
            />
            <Form.Control.Feedback type="invalid">
              {customDeadlineMessage || 'Please enter an end date'}
            </Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="finalized-switch">Finalized</Form.Label>
            <Form.Check
              type="switch"
              id="finalized-switch"
              label="Yes"
              name="finalized"
              checked={form.finalized}
              onChange={handleChange}
              className="mb-2"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="paid-switch">Paid</Form.Label>
            <Form.Check
              type="switch"
              id="paid-switch"
              label="Yes"
              name="paid"
              checked={form.paid}
              onChange={handleChange}
              className="mb-3"
            />
          </Form.Group>
          <hr />
          <h5>Invoice Lines</h5>
          {form.invoice_lines_attributes.map((line, index) => (
            <div key={index} className="d-flex align-items-start gap-2 mb-2">
              <Form.Group className="mb-3 flex-grow-1">
                <Form.Label htmlFor={`product-${index}`}>Product *</Form.Label>
                <AsyncPaginate
                  inputId={`product-${index}`}
                  placeholder="Search a product"
                  additional={defaultAdditional}
                  loadOptions={productLoadOptions}
                  value={line.product as any}
                  onChange={(product) =>
                    handleProductChange(index, product as Product)
                  }
                  getOptionLabel={(option) => option.label}
                  getOptionValue={(option) => option.id.toString()}
                  styles={{
                    control: (base) => ({
                      ...base,
                      borderColor:
                        validated && !line.product
                          ? '#dc3545'
                          : base.borderColor,
                      '&:hover': {
                        borderColor:
                          validated && !line.product
                            ? '#dc3545'
                            : base.borderColor,
                      },
                    }),
                  }}
                />
                {validated && !line.product && (
                  <Form.Text className="text-danger">
                    Please select a product
                  </Form.Text>
                )}
              </Form.Group>

              <Form.Group className="mb-3" style={{ minWidth: '120px' }}>
                <Form.Label htmlFor={`productQ-${index}`}>
                  Quantity *
                </Form.Label>
                <Form.Control
                  id={`productQ-${index}`}
                  type="number"
                  placeholder="Quantity"
                  onChange={(e) => handleQuantityChange(index, e.target.value)}
                  required
                  min={1}
                />
                <Form.Control.Feedback type="invalid">
                  Please enter a valid quantity
                </Form.Control.Feedback>
              </Form.Group>

              <Button
                variant="outline-danger remove-line-btn"
                onClick={() => handleRemoveLine(index)}
                className="remove-line-btn"
              >
                ×
              </Button>
            </div>
          ))}
          <Button className="mt-2 add-line-btn" onClick={handleAddLine}>
            + Add New Item
          </Button>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <Button variant="secondary" onClick={handleModalClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={createInvoice.isPending}
            >
              {createInvoice.isPending ? 'Saving...' : 'Save Invoice'}
            </Button>
          </div>
        </Form>
      </Offcanvas.Body>
    </Offcanvas>
  )
}
