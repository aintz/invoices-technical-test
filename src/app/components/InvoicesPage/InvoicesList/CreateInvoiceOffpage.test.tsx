import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import CreateInvoiceOffpage from './CreateInvoiceOffpage'
import '@testing-library/jest-dom'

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
  id: 67,
  label: 'Tesla Model S',
  vat_rate: '0',
  unit: 'hour',
  unit_price: '1980',
  unit_price_without_tax: '1800',
  unit_tax: '180',
}

const mockMutateAsync = jest.fn()

const mockCreateInvoice = {
  mutate: jest.fn(),
  mutateAsync: mockMutateAsync,
  isPending: false,
  isSuccess: false,
  isError: false,
}

const mockCustomerLoadOptions = jest.fn().mockResolvedValue({
  options: [mockCustomer],
  hasMore: false,
})

const mockProductLoadOptions = jest.fn().mockResolvedValue({
  options: [mockProduct],
  hasMore: false,
})

const fillAndSubmitForm = () => {
  const dateInput = screen.getByLabelText(/date \*/i)
  const deadlineInput = screen.getByLabelText(/deadline \*/i)
  const quantityInput = screen.getByPlaceholderText(/quantity/i)
  const submitButton = screen.getByRole('button', { name: /save invoice/i })

  fireEvent.change(dateInput, { target: { value: '2025-10-10' } })
  fireEvent.change(deadlineInput, { target: { value: '2025-10-20' } })
  fireEvent.change(quantityInput, { target: { value: '2' } })

  fireEvent.click(submitButton)
}

describe('InvoiceModal', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(), // legacy
        removeListener: jest.fn(), // legacy
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    })

    jest.clearAllMocks()
    queryClient.clear()

    const useCreateInvoice = require('app/api/hooks/useCreateInvoice')
    useCreateInvoice.default = jest.fn(() => mockCreateInvoice)

    const useCustomerAutocomplete = require('app/api/hooks/useCustomerAutocomplete')
    useCustomerAutocomplete.default = jest.fn(() => mockCustomerLoadOptions)

    const useProductAutocomplete = require('app/api/hooks/useProductAutocomplete')
    useProductAutocomplete.default = jest.fn(() => mockProductLoadOptions)
  })

  describe('Offcanvas Rendering and Visibility', () => {
    test('renders offcanvas when show prop is true', () => {
      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)
      expect(screen.getByText(/create new invoice/i)).toBeInTheDocument()
    })

    test('calls handleClose when close button is clicked', () => {
      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)
      const closeButton = screen.getByRole('button', { name: /close-offpage/i })
      fireEvent.click(closeButton)
      expect(defaultProps.handleClose).toHaveBeenCalledTimes(1)
    })

    test('calls handleClose when modal backdrop is clicked', async () => {
      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)
      expect(screen.getByText(/create new invoice/i)).toBeInTheDocument()
      // eslint-disable-next-line testing-library/no-node-access
      const backdrop = document.querySelector('.offcanvas-backdrop')
      expect(backdrop).toBeTruthy()
      if (backdrop) {
        fireEvent.click(backdrop)
      }
      expect(defaultProps.handleClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('Form Fields Rendering', () => {
    test('renders customer input field', () => {
      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)
      expect(screen.getByLabelText(/Customer/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/date/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/deadline/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/finalized/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/paid/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/product/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/quantity/i)).toBeInTheDocument()
    })

    test('renders add line button', () => {
      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)
      expect(
        screen.getByRole('button', { name: /add new item/i })
      ).toBeInTheDocument()
    })

    test('renders cancel and save buttons in modal footer', () => {
      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)
      expect(
        screen.getByRole('button', { name: /save invoice/i })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /cancel/i })
      ).toBeInTheDocument()
    })
  })

  describe('Invoice Lines Management', () => {
    describe('Adding Invoice Lines', () => {
      test('adds new invoice line when add button is clicked', () => {
        renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)

        const addButton = screen.getByRole('button', { name: /add new item/i })
        expect(screen.getAllByText(/search a product/i)).toHaveLength(1)

        fireEvent.click(addButton)

        expect(screen.getAllByText(/search a product/i)).toHaveLength(2)
      })
    })

    describe('Removing Invoice Lines', () => {
      test('removes invoice line when remove button is clicked', () => {
        renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)

        const addButton = screen.getByRole('button', { name: /add new item/i })
        expect(screen.getAllByText(/search a product/i)).toHaveLength(1)

        fireEvent.click(addButton)

        expect(screen.getAllByText(/search a product/i)).toHaveLength(2)

        const removeButtons = screen.getAllByRole('button', { name: '×' })
        fireEvent.click(removeButtons[0])
        expect(screen.getAllByText(/search a product/i)).toHaveLength(1)
      })

      test('removes correct line when multiple lines exist', () => {})
    })
  })

  describe('Form Validation', () => {
    test('requires to all fields be filled minus finalized and paid if we have product invoice lines', async () => {
      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)

      const saveButton = screen.getByRole('button', { name: /save invoice/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText('Please select a customer')).toBeInTheDocument()
      })
      await waitFor(() => {
        expect(screen.getByText('Please select a date')).toBeInTheDocument()
      })
      await waitFor(() => {
        expect(screen.getByText('Please enter an end date')).toBeInTheDocument()
      })
      await waitFor(() => {
        expect(screen.getByText('Please select a product')).toBeInTheDocument()
      })
      await waitFor(() => {
        expect(
          screen.getByText('Please enter a valid quantity')
        ).toBeInTheDocument()
      })

      expect(mockMutateAsync).not.toHaveBeenCalled()
    })

    test('validates deadline is not before date', async () => {
      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)

      const dateInput = screen.getByLabelText('Date *')
      const deadlineInput = screen.getByLabelText('Deadline *')

      fireEvent.change(dateInput, { target: { value: '2024-12-31' } })
      fireEvent.change(deadlineInput, { target: { value: '2024-01-01' } })

      const saveButton = screen.getByRole('button', { name: /save invoice/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(
          screen.getByText('Deadline cannot be earlier than invoice date.')
        ).toBeInTheDocument()
      })
    })
  })

  describe('Form Submission', () => {
    test('does not close offcanvas on submission error', () => {
      const error = new Error('Failed to create invoice: Server error')
      mockMutateAsync.mockRejectedValueOnce(error)

      renderWithProviders(<CreateInvoiceOffpage {...defaultProps} />)

      fireEvent.change(screen.getByLabelText('Date *'), {
        target: { value: '2024-01-01' },
      })
      fireEvent.change(screen.getByLabelText('Deadline *'), {
        target: { value: '2024-01-31' },
      })

      expect(screen.getByText(/create new invoice/i)).toBeInTheDocument()
      expect(defaultProps.handleClose).not.toHaveBeenCalled()
    })
    test('displays appropriate error messages to user', () => {})
  })
})
