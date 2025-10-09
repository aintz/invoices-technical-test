import { Invoice } from 'types'
import useUpdateInvoiceStatus from 'app/api/hooks/useUpdateInvoiceStatus'
import { useNavigate } from 'react-router-dom'

type InvoiceTablePros = { invoicesList: Invoice[] }

export const formatInvoiceTotal = (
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

export default function InvoiceTable({ invoicesList }: InvoiceTablePros) {
  const formattedInvoicesList = invoicesList.map((invoice) => ({
    ...invoice,
    formattedTotal: formatInvoiceTotal(invoice, 'price'),
    formattedTax: formatInvoiceTotal(invoice, 'tax'),
  }))

  const { mutate: finalizeInvoice } = useUpdateInvoiceStatus({
    field: 'finalized',
  })

  const { mutate: markAsPaid } = useUpdateInvoiceStatus({
    field: 'paid',
  })

  const navigate = useNavigate()

  return (
    <table className="table table-bordered table-striped">
      <thead>
        <tr>
          <th>Id</th>
          <th>Customer</th>
          <th>Address</th>
          <th>Total</th>
          <th>Tax</th>
          <th>Finalized</th>
          <th>Paid</th>
          <th>Date</th>
          <th>Deadline</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {formattedInvoicesList.length > 0 ? (
          formattedInvoicesList.map((invoice) => (
            <tr key={invoice.id}>
              <td>{invoice.id}</td>
              <td>
                {invoice.customer?.first_name} {invoice.customer?.last_name}
              </td>
              <td>
                {invoice.customer?.address}, {invoice.customer?.zip_code}{' '}
                {invoice.customer?.city}
              </td>
              <td>{invoice.formattedTotal}</td>
              <td>{invoice.formattedTax}</td>
              <td>
                {invoice.finalized ? 'Yes' : 'No'}
                <button
                  disabled={invoice.finalized}
                  onClick={() =>
                    finalizeInvoice({ id: invoice.id, value: true })
                  }
                >
                  Finalize invoice
                </button>
              </td>
              <td>
                {invoice.paid ? 'Yes' : 'No'}
                <button
                  disabled={invoice.paid}
                  onClick={() => markAsPaid({ id: invoice.id, value: true })}
                >
                  Mark as paid
                </button>
              </td>
              <td>{invoice.date}</td>
              <td>{invoice.deadline}</td>
              <td>
                <button onClick={() => navigate(`/invoice/${invoice.id}`)}>
                  Details
                </button>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={9} style={{ textAlign: 'center' }}>
              No invoices found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  )
}
