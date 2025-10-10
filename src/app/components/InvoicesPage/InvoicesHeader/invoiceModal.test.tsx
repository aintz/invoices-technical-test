import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import InvoiceModal from './InvoiceModal'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import '@testing-library/jest-dom'

// Mock dependencies
jest.mock('app/api/hooks/useCreateInvoice')
jest.mock('app/api/hooks/useCustomerAutocomplete')
jest.mock('app/api/hooks/useProductAutocomplete')

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: Infinity },
    mutations: { retry: false },
  },
})

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  )
}

const defaultProps = {
  show: true,
  handleClose: jest.fn(),
}

const mockCustomer = {
  id: 1,
  first_name: 'Eldora',
  last_name: 'Wiza',
}

const mockProduct = {
  id: 1,
  label: 'Test Product',
  vat_rate: '20',
  unit: 'piece',
  unit_price: '100',
  unit_price_without_tax: '80',
  unit_tax: '20',
}

describe('InvoiceModal', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    queryClient.clear()
  })

  describe('Modal Rendering and Visibility', () => {
    test('renders modal when show prop is true', () => {})

    test('calls handleClose when close button is clicked', () => {})

    test('calls handleClose when modal backdrop is clicked', () => {})
  })

  describe('Form Fields Rendering', () => {
    test('renders customer input field ', () => {})

    test('renders date input field', () => {})

    test('renders deadline input field', () => {})

    test('renders finalized input field', () => {})

    test('renders paid checkbox', () => {})

    test('renders invoice lines product field', () => {})

    test('renders invoice lines quantity field', () => {})
    test('renders remove line button for each invoice line', () => {})
    test('renders add line button', () => {})

    test('renders cancel and save buttons in modal footer', () => {})
  })

  describe('Invoice Lines Management', () => {
    describe('Adding Invoice Lines', () => {
      test('adds new invoice line when add button is clicked', () => {}) //add click 2 times and check for 2 lines

      //test('new invoice line has default null values for product and quantity', () => {})
      //some test about produt quantity and product select
    })

    describe('Removing Invoice Lines', () => {
      test('removes invoice line when remove button is clicked', () => {})

      test('removes correct line when multiple lines exist', () => {})
    })
  })

  describe('Form Validation', () => {
    test('requires customer to be selected', () => {})

    test('requires date to be filled', () => {})

    test('requires deadline to be filled', () => {})

    test('requires at least one invoice line', () => {})

    test('requires product for each invoice line', () => {})

    test('requires quantity for each invoice line', () => {})

    test('validates quantity is a positive number', () => {})

    test('validates deadline is not before date', () => {})
  })

  describe('Form Submission', () => {
    test('calls createInvoice mutation with correct payload structure', () => {})

    test('closes modal on successful submission', () => {})

    test('does not close modal on submission error', () => {})
    test('displays appropriate error messages to user', () => {})
    test('add one invoice line when the form is correctly submitted', () => {})
  })
})
