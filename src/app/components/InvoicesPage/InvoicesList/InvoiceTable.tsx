import { Invoice } from 'types'
import { useContext, useState, useEffect } from 'react'
import { InvoicesContext } from '..'
import {
  ArrowDownUp,
  ArrowDown,
  ArrowUp,
  PencilSquare,
} from 'react-bootstrap-icons'

import PreviewInvoice from './PreviewInvoice'
import { formatCurrency } from 'app/utils/formats'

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
  return formatCurrency(total)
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

  useEffect(() => {
    if (actionMessage) {
      const timer = setTimeout(() => {
        setActionMessage(null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [actionMessage])

  function handleSort(value: string) {
    setSort((prevSortString) => {
      let sortCriteria = prevSortString
      const isSameValue = sortCriteria.includes(value)

      if (isSameValue) {
        const isAscending = sortCriteria.includes(`+${value}`)

        if (isAscending) {
          sortCriteria = `-${value}`
        } else {
          sortCriteria = ''
        }
      } else {
        sortCriteria = `+${value}`
      }

      return sortCriteria
    })
  }

  const [selectedInvoice, setSelectedInvoice] = useState<number | null>(null)

  function handleRowClick(id: number) {
    const invoice =
      formattedInvoicesList.find((invoice) => invoice.id === id) || null

    if (invoice && invoice.id) {
      setSelectedInvoice(invoice.id)
    }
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
                  selectedInvoice === invoice.id ? 'selected-row' : ''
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
      {selectedInvoice && (
        <PreviewInvoice
          selectedInvoice={selectedInvoice}
          setSelectedInvoice={setSelectedInvoice}
          setActionMessage={setActionMessage}
        />
      )}
    </>
  )
}
