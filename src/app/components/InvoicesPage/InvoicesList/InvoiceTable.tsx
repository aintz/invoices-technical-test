import { Invoice } from 'types'
import useUpdateInvoiceStatus from 'app/api/hooks/useUpdateInvoiceStatus'
import { Toast, ToastContainer, Button } from 'react-bootstrap'
import useDeleteInvoice from 'app/api/hooks/useDeleteInvoice'
import { useNavigate } from 'react-router-dom'
import { useContext, useState, useEffect } from 'react'
import { InvoicesContext } from '..'
import {
  ArrowDownUp,
  ArrowDown,
  ArrowUp,
  Square,
  Check2All,
  Trash3,
  ArrowUpRightSquare,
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

  const [showToast, setShowToast] = useState(false)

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
    setShowToast(true)
    setSelectedInvoiceId(id)
  }

  function removeInvoice() {
    setShowToast(false)
    if (selectedInvoiceId !== null) {
      deleteInvoice.mutate(selectedInvoiceId, {
        onSuccess: () => {
          setActionMessage({
            type: 'success',
            message: 'Invoice deleted successfully',
          })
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

  function handleFinalize(invoiceId: number) {
    finalizeInvoice(
      { id: invoiceId, value: true },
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

  return (
    <>
      <div className="actions-messages">
        {actionMessage && (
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
            <th className="col-width-3">Address</th>
            <th className="col-width-2">Total</th>
            <th className="col-width-2">Tax</th>
            <th className="col-width-2">Finalized</th>
            <th className="col-width-2">Paid</th>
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
              <tr key={invoice.id}>
                <td className="col-width-1" align="center">
                  {invoice.id}
                </td>
                <td className="col-width-3" align="center">
                  {invoice.customer?.first_name} {invoice.customer?.last_name}
                </td>
                <td className="col-width-3" align="center">
                  {invoice.customer?.address}, {invoice.customer?.zip_code}{' '}
                  {invoice.customer?.city}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.formattedTotal}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.formattedTax}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.finalized ? (
                    <Check2All />
                  ) : (
                    <button
                      className="button-filter"
                      onClick={() => handleFinalize(invoice.id)}
                    >
                      <Square />
                    </button>
                  )}
                </td>
                <td className="col-width-2" align="center">
                  {invoice.paid ? (
                    <Check2All />
                  ) : (
                    <button
                      className="button-filter"
                      onClick={() => handleMarkAsPaid(invoice.id)}
                    >
                      <Square />
                    </button>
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
                    onClick={() => navigate(`/invoice/${invoice.id}`)}
                  >
                    <ArrowUpRightSquare />
                  </button>
                  <button
                    className="button-filter"
                    onClick={() => handleDelete(invoice.id)}
                    disabled={invoice.finalized}
                  >
                    <Trash3 />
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
      <ToastContainer
        className="p-3"
        position="top-center"
        style={{ zIndex: 1 }}
      >
        <Toast show={showToast} onClose={() => setShowToast(false)}>
          <Toast.Header>
            <img
              src="holder.js/20x20?text=%20"
              className="rounded me-2"
              alt=""
            />
            <strong className="me-auto">Delete invoice</strong>
          </Toast.Header>
          <Toast.Body>
            Are you sure you want to delete this invoice?
            <Button onClick={removeInvoice}>Yes</Button>
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  )
}
