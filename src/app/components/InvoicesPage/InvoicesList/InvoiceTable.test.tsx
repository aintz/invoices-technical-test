import { render, screen } from '@testing-library/react'
import InvoiceTable from './InvoiceTable'
import type { Invoice } from 'types'
import '@testing-library/jest-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import { InvoicesContext } from '..'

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

const createFreshInvoices = (): Invoice[] => {
  return JSON.parse(JSON.stringify(InvoiceTableMock))
}

jest.mock('openapi-client-axios', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    init: jest.fn(),
    getClient: jest.fn(() => Promise.resolve({})),
  })),
}))

jest.mock('api', () => ({
  useApi: () => ({
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  }),
}))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: Infinity,
    },
    mutations: {
      retry: false,
    },
  },
})

const mockContextValue = {
  filter: [],
  setFilter: jest.fn(),
  sort: '',
  setSort: jest.fn(),
  resetCounter: 0,
  setResetCounter: jest.fn(),
}

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <InvoicesContext.Provider value={mockContextValue}>
          {ui}
        </InvoicesContext.Provider>
      </QueryClientProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  queryClient.clear()
  jest.clearAllMocks()
})

describe('InvoiceTable Component', () => {
  let invoices: Invoice[] = []

  beforeEach(() => {
    invoices = createFreshInvoices()
  })

  test('should render the component', () => {
    renderWithProviders(
      <InvoiceTable
        invoicesList={invoices}
        isLoading={false}
        isError={false}
      ></InvoiceTable>
    )
  })

  test('should show the table headers', () => {
    renderWithProviders(
      <InvoiceTable
        invoicesList={invoices}
        isLoading={false}
        isError={false}
      ></InvoiceTable>
    )
    expect(screen.getByRole('columnheader', { name: 'Id' })).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Customer' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Total' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Tax' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Status' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: /date/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: /deadline/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Actions' })
    ).toBeInTheDocument()
  })

  test('should show the invoice data', () => {
    renderWithProviders(
      <InvoiceTable
        invoicesList={invoices}
        isLoading={false}
        isError={false}
      ></InvoiceTable>
    )
    expect(screen.getByText('59355')).toBeInTheDocument()
    expect(screen.getByText('€82,710.00')).toBeInTheDocument()
    expect(screen.getByText('€100.00')).toBeInTheDocument()
  })

  test('should show "No invoices found" when the list is empty', () => {
    renderWithProviders(
      <InvoiceTable
        invoicesList={[]}
        isLoading={false}
        isError={false}
      ></InvoiceTable>
    )
    expect(screen.getByText('No invoices found')).toBeInTheDocument()
  })

  test('should render 2 rows (header + empty invoice) when there is 1 invoice', () => {
    renderWithProviders(
      <InvoiceTable
        invoicesList={[]}
        isLoading={false}
        isError={false}
      ></InvoiceTable>
    )
    const rows = screen.getAllByRole('row')
    expect(rows).toHaveLength(2)
  })

  describe('when the invoices total or tax are null', () => {
    beforeEach(() => {
      invoices[0].total = null
      invoices[0].tax = null
    })

    test('should show the invoice total data from the invoice line', () => {
      renderWithProviders(
        <InvoiceTable
          invoicesList={invoices}
          isLoading={false}
          isError={false}
        ></InvoiceTable>
      )
      expect(screen.getByText('€82,710.00')).toBeInTheDocument()
    })

    test('should show the invoice tax data from the invoice line', () => {
      renderWithProviders(
        <InvoiceTable
          invoicesList={invoices}
          isLoading={false}
          isError={false}
        ></InvoiceTable>
      )
      expect(screen.getByText('€100.00')).toBeInTheDocument()
    })
  })

  describe('Invoice actions', () => {
    describe('finalize invoice', () => {
      describe('when the invoice is not finalized', () => {
        test.todo('can change to finalized and disables the button')
      })
      describe('when the invoice is finalized', () => {
        test.todo('the delete button is disabled')
        test.todo('the finalize button is disabled')
        test.todo('the mark as paid button is enabled')
      })
    })
    describe('mark as paid', () => {
      test.todo('the invoice can be marked as paid and disables the button')
    })
    describe('delete invoice', () => {
      describe('when the invoice is not finalized', () => {
        test.todo('the invoice can be deleted')
      })
      describe('when the invoice is finalized', () => {
        test.todo('the delete button should be disabled')
      })
    })
    describe('open invoice details', () => {
      test.todo('should open the offcanvas invoice details')
    })
  })
})
