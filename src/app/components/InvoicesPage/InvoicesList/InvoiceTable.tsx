import { Invoice } from 'types'
import useUpdateInvoiceStatus from 'app/api/hooks/useUpdateInvoiceStatus'
import { Button, Offcanvas, Modal, Dropdown } from 'react-bootstrap'
import useDeleteInvoice from 'app/api/hooks/useDeleteInvoice'
import { useNavigate } from 'react-router-dom'
import { useContext, useState, useEffect } from 'react'
import { InvoicesContext } from '..'
import {
  ArrowDownUp,
  ArrowDown,
  ArrowUp,
  ArrowUpRightSquare,
  ChevronDoubleRight,
  Trash,
  ThreeDotsVertical,
  PencilSquare,
  CheckCircle,
  Pen,
} from 'react-bootstrap-icons'

type InvoiceTablePros = {
  invoicesList: Invoice[]
  isLoading: boolean
  isError: boolean
}

const formatInvoiceTotal = (
  invoice: Invoice,
  type: 'price' | 'tax'
): string => {
  const total = invoice.invoice_lines.reduce(
    (acc, line) => acc + Number(type === 'price' ? line.price : line.tax),
    0
  )

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(total)
}

export default function InvoiceTable({
  invoicesList,
  isLoading,
  isError,
}: InvoiceTablePros) {
  const { sort, setSort } = useContext(InvoicesContext)

  const formattedInvoicesList = invoicesList.map((invoice) => ({
    ...invoice,
    formattedTotal: formatInvoiceTotal(invoice, 'price'),
    formattedTax: formatInvoiceTotal(invoice, 'tax'),
  }))

  const [actionMessage, setActionMessage] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const { mutate: finalizeInvoice } = useUpdateInvoiceStatus({
    field: 'finalized',
  })

  const { mutate: markAsPaid } = useUpdateInvoiceStatus({
    field: 'paid',
  })

  const deleteInvoice = useDeleteInvoice()

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false)

  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(
    null
  )

  useEffect(() => {
    if (actionMessage) {
      const timer = setTimeout(() => {
        setActionMessage(null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [actionMessage])

  function handleDelete(id: number) {
    setShowDeleteConfirm(true)
    setSelectedInvoiceId(id)
  }

  function confirmDelete() {
    setShowDeleteConfirm(false)
    if (selectedInvoiceId !== null) {
      deleteInvoice.mutate(selectedInvoiceId, {
        onSuccess: () => {
          setActionMessage({
            type: 'success',
            message: 'Invoice deleted successfully',
          })
          // Close offcanvas since invoice no longer exists
          setSelectedInvoice(null)
        },
        onError: (error) => {
          setActionMessage({
            type: 'error',
            message: 'Failed to delete invoice. Please try again.',
          })
        },
      })
      setSelectedInvoiceId(null)
    }
    setSelectedInvoiceId(null)
  }

  function cancelDelete() {
    setShowDeleteConfirm(false)
    setSelectedInvoiceId(null)
  }

  function handleFinalize(invoiceId: number) {
    setShowFinalizeConfirm(true)
    setSelectedInvoiceId(invoiceId)
  }

  function confirmFinalize() {
    setShowFinalizeConfirm(false)
    if (selectedInvoiceId !== null) {
      finalizeInvoice(
        { id: selectedInvoiceId, value: true },
        {
          onSuccess: () => {
            setActionMessage({
              type: 'success',
              message: 'Invoice finalized successfully',
            })
          },
          onError: (error) => {
            setActionMessage({
              type: 'error',
              message: 'Failed to finalize invoice. Please try again.',
            })
          },
        }
      )
      setSelectedInvoiceId(null)
    }
  }

  function cancelFinalize() {
    setShowFinalizeConfirm(false)
    setSelectedInvoiceId(null)
  }

  function handleRevertToDraft(invoiceId: number) {
    finalizeInvoice(
      { id: invoiceId, value: false },
      {
        onSuccess: () => {
          setActionMessage({
            type: 'success',
            message: 'Invoice reverted to draft successfully',
          })
        },
        onError: (error) => {
          setActionMessage({
            type: 'error',
            message: 'Failed to revert invoice to draft. Please try again.',
          })
        },
      }
    )
  }

  function handleMarkAsPaid(invoiceId: number) {
    markAsPaid(
      { id: invoiceId, value: true },
      {
        onSuccess: () => {
          setActionMessage({
            type: 'success',
            message: 'Invoice marked as paid successfully',
          })
        },
        onError: (error) => {
          setActionMessage({
            type: 'error',
            message: 'Failed to mark invoice as paid. Please try again.',
          })
        },
      }
    )
  }

  function handleMarkAsUnpaid(invoiceId: number) {
    markAsPaid(
      { id: invoiceId, value: false },
      {
        onSuccess: () => {
          setActionMessage({
            type: 'success',
            message: 'Invoice marked as unpaid successfully',
          })
        },
        onError: (error) => {
          setActionMessage({
            type: 'error',
            message: 'Failed to mark invoice as unpaid. Please try again.',
          })
        },
      }
    )
  }

  const navigate = useNavigate()

  function handleSort(value: string) {
    setSort((prevSortString) => {
      const sortCriteria = prevSortString.split(',').filter((s) => s)
      const isAscending = sortCriteria.includes('+' + value)
      const isDescending = sortCriteria.includes('-' + value)

      let newSortCriteria = [...sortCriteria]

      if (isAscending) {
        newSortCriteria = newSortCriteria.map((item) =>
          item === '+' + value ? '-' + value : item
        )
      } else if (isDescending) {
        newSortCriteria = newSortCriteria.filter((item) => item !== '-' + value)
      } else {
        newSortCriteria.push('+' + value)
      }

      return newSortCriteria.join(',')
    })
  }

  type FormattedInvoice = Invoice & {
    formattedTotal: string
    formattedTax: string
  }

  const [selectedInvoice, setSelectedInvoice] =
    useState<FormattedInvoice | null>(null)

  function handleRowClick(id: number) {
    const invoice =
      formattedInvoicesList.find((invoice) => invoice.id === id) || null
    setSelectedInvoice(invoice)
  }

  return (
    <>
      <div className="actions-messages">
        {actionMessage && !selectedInvoice && (
          <div
            className={`alert ${
              actionMessage.type === 'success'
                ? 'alert-success'
                : 'alert-danger'
            } alert-dismissible fade show`}
            role="alert"
          >
            {actionMessage.message}
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setActionMessage(null)}
            ></button>
          </div>
        )}
      </div>
      <table className="table table-bordered ">
        <thead>
          <tr>
            <th className="col-width-1">Id</th>
            <th className="col-width-3">Customer</th>
            <th className="col-width-2">Total</th>
            <th className="col-width-2">Tax</th>
            <th className="col-width-2">Status</th>
            <th className="col-width-2" align="center">
              Date
              <button
                className="button-filter"
                onClick={() => handleSort('date')}
              >
                {sort.includes('+date') ? (
                  <ArrowUp />
                ) : sort.includes('-date') ? (
                  <ArrowDown />
                ) : (
                  <ArrowDownUp />
                )}
              </button>
            </th>
            <th className="col-width-2">
              Deadline
              <button
                className="button-filter"
                onClick={() => handleSort('deadline')}
              >
                {sort.includes('+deadline') ? (
                  <ArrowUp />
                ) : sort.includes('-deadline') ? (
                  <ArrowDown />
                ) : (
                  <ArrowDownUp />
                )}
              </button>
            </th>
            <th className="col-width-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {isLoading || isError ? (
            <tr>
              <td colSpan={10} style={{ textAlign: 'center' }}>
                {isLoading ? 'Loading invoices...' : 'Error loading invoices'}
              </td>
            </tr>
          ) : formattedInvoicesList.length > 0 ? (
            formattedInvoicesList.map((invoice) => (
              <tr
                className={`row-click ${
                  selectedInvoice?.id === invoice.id ? 'selected-row' : ''
                }`}
                key={invoice.id}
                onClick={() => handleRowClick(invoice.id)}
              >
                <td className="col-width-1" align="center">
                  {invoice.id}
                </td>
                <td className="col-width-3" align="center">
                  {invoice.customer?.first_name} {invoice.customer?.last_name}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.formattedTotal}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.formattedTax}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.paid ? (
                    <span className="badge bg-success">Paid</span>
                  ) : (
                    <span className="badge bg-warning">Unpaid</span>
                  )}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.date}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.deadline}
                </td>
                <td className="col-width-2" align="center">
                  <button
                    className="button-filter"
                    onClick={() => handleRowClick(invoice.id)}
                  >
                    <PencilSquare />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={10} style={{ textAlign: 'center' }}>
                No invoices found
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <Offcanvas
        show={!!selectedInvoice}
        onHide={() => setSelectedInvoice(null)}
        placement="end"
        backdrop={true}
        scroll={true}
      >
        <Offcanvas.Header closeButton={false}>
          <div className="d-flex align-items-center justify-content-between w-100 py-2">
            <div className="d-flex align-items-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedInvoice(null)}
                className="me-3 p-1 border-0"
                style={{ background: 'transparent' }}
              >
                <ChevronDoubleRight size={18} />
              </Button>
              <Offcanvas.Title className="mb-0">
                Invoice #{selectedInvoice?.id}
              </Offcanvas.Title>
            </div>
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
                    onClick={() => handleDelete(selectedInvoice.id)}
                    className="text-danger"
                  >
                    <Trash size={14} className="me-2" />
                    Delete Invoice
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            )}
          </div>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {selectedInvoice ? (
            <div>
              {/* Action Messages in Offcanvas */}
              {actionMessage && (
                <div
                  className={`alert alert-${
                    actionMessage.type === 'success' ? 'success' : 'danger'
                  } alert-dismissible fade show mb-3`}
                  role="alert"
                >
                  {actionMessage.message}
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setActionMessage(null)}
                  ></button>
                </div>
              )}

              {/* Basic Info */}
              <div className="mb-4">
                <h6 className="mb-3">Invoice Information</h6>
                <p>
                  <strong>Customer:</strong>{' '}
                  {selectedInvoice.customer?.first_name}{' '}
                  {selectedInvoice.customer?.last_name}
                </p>
                <p>
                  <strong>Date:</strong> {selectedInvoice.date}
                </p>
                <p>
                  <strong>Deadline:</strong> {selectedInvoice.deadline}
                </p>
                <p>
                  <strong>Total:</strong> {selectedInvoice.formattedTotal}
                </p>
                <p>
                  <strong>Tax:</strong> {selectedInvoice.formattedTax}
                </p>
              </div>

              {/* Status & Actions */}
              <div className="mb-4">
                <h6 className="mb-3">Status & Actions</h6>

                {/* Payment Status */}
                <div className="bg-light rounded p-3 mb-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <span className="me-2">
                        <strong>Payment Status:</strong>
                      </span>
                      {selectedInvoice.paid ? (
                        <span className="badge bg-success">Paid</span>
                      ) : (
                        <span className="badge bg-warning">Unpaid</span>
                      )}
                    </div>
                    <div>
                      {selectedInvoice.paid ? (
                        <Button
                          size="sm"
                          variant="outline-warning"
                          onClick={() => handleMarkAsUnpaid(selectedInvoice.id)}
                        >
                          Mark as Unpaid
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline-success"
                          onClick={() => handleMarkAsPaid(selectedInvoice.id)}
                        >
                          <CheckCircle className="me-1" size={14} />
                          Mark as Paid
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Invoice Status */}
                <div className="bg-light rounded p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <span className="me-2">
                        <strong>Invoice Status:</strong>
                      </span>
                      {selectedInvoice.finalized ? (
                        <span className="badge bg-success">Finalized</span>
                      ) : (
                        <span className="badge bg-warning">Draft</span>
                      )}
                    </div>
                    <div>
                      {selectedInvoice.finalized ? (
                        <Button
                          size="sm"
                          variant="outline-warning"
                          onClick={() =>
                            handleRevertToDraft(selectedInvoice.id)
                          }
                        >
                          Revert to Draft
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline-success"
                          onClick={() => handleFinalize(selectedInvoice.id)}
                        >
                          <CheckCircle className="me-1" size={14} />
                          Finalize
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Lines */}
              <div className="mb-4">
                <h6 className="mb-3">Product Lines</h6>
                {selectedInvoice.invoice_lines &&
                selectedInvoice.invoice_lines.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Price</th>
                          <th>Tax</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.invoice_lines.map((line, index) => (
                          <tr key={index}>
                            <td>{line.product?.label || 'N/A'}</td>
                            <td>{line.quantity}</td>
                            <td>€{Number(line.price).toFixed(2)}</td>
                            <td>€{Number(line.tax).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-muted">No product lines available</p>
                )}
              </div>
            </div>
          ) : (
            <p>Error loading the invoice details, please try again</p>
          )}
        </Offcanvas.Body>
      </Offcanvas>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteConfirm} onHide={cancelDelete} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete invoice #{selectedInvoiceId}?</p>
          <p className="text-danger">
            <strong>Warning:</strong> This action cannot be undone.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={cancelDelete}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            <Trash className="me-1" size={14} />
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Finalize Confirmation Modal */}
      <Modal show={showFinalizeConfirm} onHide={cancelFinalize} centered>
        <Modal.Header closeButton>
          <Modal.Title>Finalize Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to finalize invoice #{selectedInvoiceId}?</p>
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
            <CheckCircle className="me-1" size={14} />
            Finalize
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}
