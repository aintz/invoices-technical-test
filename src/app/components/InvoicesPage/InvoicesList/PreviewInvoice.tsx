import {
  Offcanvas,
  Button,
  Dropdown,
  Container,
  Row,
  Col,
  Table,
  Modal,
} from 'react-bootstrap'
import { ThreeDotsVertical, ChevronDoubleRight } from 'react-bootstrap-icons'
import { formatCurrency } from 'app/utils/formats'
import useDeleteInvoice from 'app/api/hooks/useDeleteInvoice'
import { useEffect, useState } from 'react'
import useUpdateInvoiceStatus from 'app/api/hooks/useUpdateInvoiceStatus'
import useGetInvoiceDetails from 'app/api/hooks/useGetInvoiceDetails'
import useGetCustomerData from 'app/api/hooks/useGetCustomerData'

type Props = {
  selectedInvoice: number | null
  setSelectedInvoice: React.Dispatch<React.SetStateAction<number | null>>
  setActionMessage: React.Dispatch<
    React.SetStateAction<{
      type: 'success' | 'error'
      message: string
    } | null>
  >
}

export default function PreviewInvoice({
  selectedInvoice,
  setSelectedInvoice,
  setActionMessage,
}: Props) {
  const { data } = useGetInvoiceDetails({
    id: selectedInvoice,
  })

  const { mutate: finalizeInvoice } = useUpdateInvoiceStatus({
    field: 'finalized',
  })

  const { mutate: markAsPaid } = useUpdateInvoiceStatus({
    field: 'paid',
  })

  const deleteInvoice = useDeleteInvoice()

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false)
  const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false)
  const [localActionMessage, setLocalActionMessage] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  useEffect(() => {
    if (localActionMessage) {
      const timer = setTimeout(() => {
        setLocalActionMessage(null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [localActionMessage])

  function handleDelete(id: number) {
    setShowDeleteConfirm(true)
  }

  function confirmDelete() {
    setShowDeleteConfirm(false)
    if (selectedInvoice) {
      deleteInvoice.mutate(selectedInvoice, {
        onSuccess: () => {
          setActionMessage({
            type: 'success',
            message: 'Invoice deleted successfully',
          })
          setSelectedInvoice(null)
        },
        onError: (error) => {
          setActionMessage({
            type: 'error',
            message: 'Failed to delete invoice. Please try again.',
          })
          setSelectedInvoice(null)
        },
      })
    }
  }

  function cancelDelete() {
    setShowDeleteConfirm(false)
  }

  function handleFinalize(invoiceId: number) {
    setShowFinalizeConfirm(true)
  }

  function confirmFinalize() {
    setShowFinalizeConfirm(false)
    if (selectedInvoice) {
      finalizeInvoice(
        { id: selectedInvoice, value: true },
        {
          onSuccess: () => {
            setLocalActionMessage({
              type: 'success',
              message: 'Invoice finalized successfully',
            })
          },
          onError: (error) => {
            setLocalActionMessage({
              type: 'error',
              message: 'Failed to finalize invoice. Please try again.',
            })
          },
        }
      )
    }
  }

  function cancelFinalize() {
    setShowFinalizeConfirm(false)
  }

  function handleMarkAsPaid(invoiceId: number) {
    markAsPaid(
      { id: invoiceId, value: true },
      {
        onSuccess: () => {
          setLocalActionMessage({
            type: 'success',
            message: 'Invoice marked as paid successfully',
          })
        },
        onError: (error) => {
          setLocalActionMessage({
            type: 'error',
            message: 'Failed to mark invoice as paid. Please try again.',
          })
        },
      }
    )
  }

  const invoice = data

  const { data: customer } = useGetCustomerData({
    customer_id: data?.customer_id ?? null,
  })

  return (
    <>
      <Offcanvas
        show={!!selectedInvoice}
        onHide={() => setSelectedInvoice(null)}
        placement="end"
        backdrop={true}
        scroll={true}
      >
        <Offcanvas.Header closeButton={false}>
          <Offcanvas.Title className="mb-0">
            Status
            {invoice?.paid ? (
              <span className="badge bg-success">Paid</span>
            ) : (
              <span className="badge bg-warning">Unpaid</span>
            )}
            {invoice?.finalized ? (
              <span className="badge bg-success">Finalized</span>
            ) : (
              <span className="badge bg-warning">Draft</span>
            )}
          </Offcanvas.Title>
          <div className="d-flex">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedInvoice(null)}
              className="border-0 p-0"
              style={{ background: 'transparent' }}
            >
              <ChevronDoubleRight size={18} />
            </Button>
            {selectedInvoice && (
              <Dropdown>
                <Dropdown.Toggle
                  variant="ghost"
                  size="sm"
                  className="p-1 border-0"
                  style={{ background: 'transparent' }}
                >
                  <ThreeDotsVertical size={16} />
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item
                    disabled={invoice?.finalized}
                    onClick={() => handleDelete(invoice?.id as number)}
                  >
                    Delete Invoice
                    <span
                      className={
                        invoice?.finalized
                          ? ' disabled-span show-span'
                          : 'disabled-span'
                      }
                    >
                      (disabled)
                    </span>
                  </Dropdown.Item>
                  <Dropdown.Item
                    disabled={invoice?.finalized}
                    onClick={() => handleFinalize(invoice?.id as number)}
                  >
                    Finalize Invoice
                    <span
                      className={
                        invoice?.finalized
                          ? 'disabled-span show-span'
                          : 'disabled-span'
                      }
                    >
                      (disabled)
                    </span>
                  </Dropdown.Item>
                  <Dropdown.Item
                    disabled={invoice?.paid}
                    onClick={() => handleMarkAsPaid(invoice?.id as number)}
                  >
                    Mark as paid
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            )}
          </div>
        </Offcanvas.Header>

        <Offcanvas.Body>
          {localActionMessage && (
            <div
              className={`alert ${
                localActionMessage.type === 'success'
                  ? 'alert-success'
                  : 'alert-danger'
              } alert-dismissible fade show mb-3`}
              role="alert"
            >
              {localActionMessage.message}
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setLocalActionMessage(null)}
              ></button>
            </div>
          )}
          {selectedInvoice ? (
            <Container
              className="p-4 border rounded shadow-sm invoice-container"
              style={{ maxWidth: '800px' }}
            >
              <Row className="mb-4">
                <Col className="text-start">
                  <h5>Invoice Nº: {invoice?.id}</h5>
                  <p>
                    <span>Date:</span> {invoice?.date}
                  </p>
                  <p>
                    <span>Deadline:</span> {invoice?.deadline}
                  </p>
                </Col>
                <Col className="text-end">
                  <h5>Bill To:</h5>
                  {customer ? (
                    <>
                      <p>
                        <strong>
                          {customer.first_name} {customer.last_name}
                        </strong>
                      </p>
                      <p className="mb-1">{customer.address}</p>
                      <p className="mb-1">
                        {customer.zip_code} {customer.city}
                      </p>
                      <p>{customer.country}</p>
                    </>
                  ) : (
                    <p className="text-muted">Loading customer...</p>
                  )}
                </Col>
              </Row>

              <Table bordered>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="text-center">Qty</th>
                    <th className="text-center">Unit Price (€)</th>
                    <th className="text-center">Tax (€)</th>
                    <th className="text-center">Total (€)</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice && invoice?.invoice_lines.length > 0 ? (
                    invoice?.invoice_lines.map((line, index) => (
                      <tr key={index}>
                        <td className="text-center">
                          {line.product?.label || 'N/A'}
                        </td>
                        <td className="text-center">{line.quantity}</td>
                        <td className="text-center">
                          {formatCurrency(
                            Number(line.product.unit_price_without_tax)
                          )}
                        </td>
                        <td className="text-center">
                          {formatCurrency(Number(line.product.unit_tax))}
                        </td>
                        <td className="text-center">
                          {formatCurrency(Number(line.price))}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center' }}>
                        No products on the invoice
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>

              <Row>
                <Col md={{ span: 4, offset: 8 }}>
                  <Table borderless size="sm">
                    <tbody>
                      <tr>
                        <td className="text-end">
                          <strong>Tax:</strong>
                        </td>
                        <td className="text-end">
                          {formatCurrency(invoice?.tax)}
                        </td>
                      </tr>
                      <tr>
                        <td className="text-end">
                          <strong>Total:</strong>
                        </td>
                        <td className="text-end">
                          <strong>{formatCurrency(invoice?.total)}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </Col>
              </Row>
            </Container>
          ) : (
            <Container
              className="p-4 border rounded shadow-sm invoice-container"
              style={{ maxWidth: '800px' }}
            >
              <Row className="mb-4">
                <Col className="text-start">
                  <h5>Error loading the invoice data, please try again</h5>
                </Col>
              </Row>
            </Container>
          )}
        </Offcanvas.Body>
      </Offcanvas>
      <Modal show={showDeleteConfirm} onHide={cancelDelete} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete invoice #{selectedInvoice}?</p>
          <p className="text-danger">
            <strong>Warning:</strong> This action cannot be undone.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={cancelDelete}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showFinalizeConfirm} onHide={cancelFinalize} centered>
        <Modal.Header closeButton>
          <Modal.Title>Finalize Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to finalize invoice #{selectedInvoice}?</p>
          <p className="text-warning">
            <strong>Note:</strong> If you do this you can only update the paid
            status.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={cancelFinalize}>
            Cancel
          </Button>
          <Button variant="primary" onClick={confirmFinalize}>
            Finalize
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}
