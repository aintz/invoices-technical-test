import { render, screen } from '@testing-library/react'
import InvoiceTable from '../InvoiceTable'
import type { Invoice } from 'types'
import '@testing-library/jest-dom'
import { formatInvoiceTotal } from '../InvoiceTable'

const InvoiceTableMock: Invoice[] = [
  {
    id: 59355,
    customer_id: 157,
    finalized: false,
    paid: false,
    date: '2025-09-30',
    deadline: '2025-10-23',
    total: null,
    tax: null,
    customer: {
      id: 157,
      first_name: 'Janeen',
      last_name: 'Smitham',
      address: '32719 Jesus Coves',
      zip_code: '92059',
      city: 'West Arlieburgh',
      country: 'Hungary',
      country_code: 'HU',
    },
    invoice_lines: [
      {
        id: 91176,
        invoice_id: 59355,
        product_id: 152,
        quantity: 6,
        unit: 'piece',
        label: 'Nissan Pathfiner',
        vat_rate: '0',
        price: '82710.0',
        tax: '100.0',
        product: {
          id: 152,
          label: 'Nissan Pathfiner',
          vat_rate: '0',
          unit: 'piece',
          unit_price: '13785.0',
          unit_price_without_tax: '13785.0',
          unit_tax: '0.0',
        },
      },
    ],
  },
]

describe('InvoiceTable Component', () => {
  test('should render the component', () => {
    render(<InvoiceTable invoicesList={InvoiceTableMock}></InvoiceTable>)
  })

  test('should show the table headers', () => {
    render(<InvoiceTable invoicesList={InvoiceTableMock}></InvoiceTable>)
    expect(screen.getByRole('columnheader', { name: 'Id' })).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Customer' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Address' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Total' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Tax' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Finalized' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Paid' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Date' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Deadline' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Actions' })
    ).toBeInTheDocument()
  })

  test('should show the invoice data', () => {
    render(<InvoiceTable invoicesList={InvoiceTableMock}></InvoiceTable>)
    expect(screen.getByText('59355')).toBeInTheDocument()
    expect(screen.getByText('€82,710.0')).toBeInTheDocument()
    expect(screen.getByText('€100.0')).toBeInTheDocument()
  })

  test('should show "No invoices found" when the list is empty', () => {
    render(<InvoiceTable invoicesList={[]}></InvoiceTable>)
    expect(screen.getByText('No invoices found')).toBeInTheDocument()
  })

  test('should render 2 rows (header + empty invoice) when there is 1 invoice', () => {
    render(<InvoiceTable invoicesList={[]}></InvoiceTable>)
    const rows = screen.getAllByRole('row')
    expect(rows).toHaveLength(2)
  })
})

describe('formatInvoiceTotal utility function', () => {
  test('should format and sum total correctly', () => {
    render(<InvoiceTable invoicesList={InvoiceTableMock}></InvoiceTable>)
    const expectedTotal = '€82,710.0'

    const resultTotal = formatInvoiceTotal(InvoiceTableMock[0], 'price')

    expect(resultTotal).toBe(expectedTotal)
  })
  test('should format and sum tax correctly', () => {
    render(<InvoiceTable invoicesList={InvoiceTableMock}></InvoiceTable>)
    const expectedTax = '€100.0'

    const resultTax = formatInvoiceTotal(InvoiceTableMock[0], 'tax')

    expect(resultTax).toBe(expectedTax)
  })
})
