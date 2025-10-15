import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import useCreateInvoice from './useCreateInvoice'
import React from 'react'

jest.mock('api', () => ({
  useApi: jest.fn(),
}))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
})

const wrapper = ({ children }: { children: React.ReactNode }) => {
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    children
  )
}

const mockApi = {
  postInvoices: jest.fn(),
}

const mockInvoiceData = {
  invoice: {
    customer_id: 123,
    finalized: false,
    paid: false,
    date: '2024-10-10',
    deadline: '2024-10-15',
    invoice_lines_attributes: [
      {
        product_id: 1,
        quantity: 2,
      },
    ],
  },
}

const mockCreatedInvoice = {
  id: 999,
  customer_id: 123,
  finalized: false,
  paid: false,
  date: '2024-01-01',
  deadline: '2024-01-31',
  total: '200.00',
  tax: '40.00',
  invoice_lines: [
    {
      id: 9181,
      invoice_id: 5785,
      product_id: 67,
      quantity: 1,
      label: 'Tesla Model S with Pennylane logo',
      unit: 'hour',
      vat_rate: '0',
      price: '1s20.00',
      tax: '20.00',
      product: {
        id: 67,
        label: 'Tesla Model S',
        vat_rate: '0',
        unit: 'hour',
        unit_price: '1980',
        unit_price_without_tax: '1800',
        unit_tax: '180',
      },
    },
  ],
  customer: {
    id: 6773,
    first_name: 'Jean',
    last_name: 'Dupont',
    address: '9 impasse Sauvey',
    zip_code: '50100',
    city: 'Cherbourg',
    country: 'France',
    country_code: 'FR',
  },
}

describe('useCreateInvoice', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    queryClient.clear()
    const { useApi } = require('api')
    useApi.mockReturnValue(mockApi)
  })

  describe('Hook Initialization', () => {
    test('returns mutation object', () => {
      const { result } = renderHook(() => useCreateInvoice(), { wrapper })
      expect(result.current).toHaveProperty('mutate')
      expect(result.current).toHaveProperty('mutateAsync')
      expect(result.current).toHaveProperty('isPending')
      expect(result.current).toHaveProperty('isError')
      expect(result.current).toHaveProperty('isSuccess')
    })

    test('initializes with correct default state', () => {
      const { result } = renderHook(() => useCreateInvoice(), { wrapper })
      expect(result.current.data).toBeUndefined()
      expect(result.current.isSuccess).toBe(false)
      expect(result.current.isError).toBe(false)
      expect(result.current.isPending).toBe(false)
    })
  })

  describe('Successful Invoice Creation', () => {
    test('calls API with correct parameters', async () => {
      mockApi.postInvoices.mockResolvedValue({
        status: 200,
        data: mockCreatedInvoice,
      })

      const { result } = renderHook(() => useCreateInvoice(), { wrapper })

      await result.current.mutateAsync(mockInvoiceData)

      expect(mockApi.postInvoices).toHaveBeenCalledWith({}, mockInvoiceData)
      expect(mockApi.postInvoices).toHaveBeenCalledTimes(1)
    })

    test('returns created invoice data on success', async () => {
      mockApi.postInvoices.mockResolvedValue({
        status: 200,
        data: mockCreatedInvoice,
      })

      const { result } = renderHook(() => useCreateInvoice(), { wrapper })

      await result.current.mutateAsync(mockInvoiceData)

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })
      await waitFor(() => {
        expect(result.current.data).toMatchObject(mockCreatedInvoice)
      })
    })

    test('sets isSuccess to true after successful creation', async () => {
      mockApi.postInvoices.mockResolvedValue({
        status: 200,
        data: mockCreatedInvoice,
      })

      const { result } = renderHook(() => useCreateInvoice(), { wrapper })

      await result.current.mutateAsync(mockInvoiceData)

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })
      await waitFor(() => {
        expect(result.current.isPending).toBe(false)
      })
    })
  })

  describe('Error Handling', () => {
    test('handles API error responses', async () => {
      mockApi.postInvoices.mockResolvedValue({
        status: 400,
        statusText: 'Bad request',
      })
      const { result } = renderHook(() => useCreateInvoice(), { wrapper })
      await expect(result.current.mutateAsync(mockInvoiceData)).rejects.toThrow(
        'Bad request'
      )
    })

    test('throws error for non-200 status codes', async () => {
      mockApi.postInvoices.mockResolvedValue({
        status: 500,
        statusText: 'Internal Server Error',
      })
      const { result } = renderHook(() => useCreateInvoice(), { wrapper })
      await expect(result.current.mutateAsync(mockInvoiceData)).rejects.toThrow(
        'Failed to create invoice'
      )
    })

    test('includes error message in thrown error', async () => {
      mockApi.postInvoices.mockResolvedValue({
        status: 404,
        statusText: 'Not Found',
        data: { message: 'Product not found' },
      })
      const { result } = renderHook(() => useCreateInvoice(), { wrapper })
      await expect(result.current.mutateAsync(mockInvoiceData)).rejects.toThrow(
        'Product not found'
      )
    })

    test('sets isError to true on failure', async () => {
      mockApi.postInvoices.mockResolvedValue({
        status: 404,
        statusText: 'Not Found',
        data: { message: 'Product not found' },
      })

      const { result } = renderHook(() => useCreateInvoice(), { wrapper })

      try {
        await result.current.mutateAsync(mockInvoiceData)
      } catch (e) {}

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })
    })
  })

  describe('Loading States', () => {
    test('sets isPending to true during mutation', async () => {
      mockApi.postInvoices.mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () => resolve({ status: 200, data: mockCreatedInvoice }),
              100
            )
          )
      )

      const { result } = renderHook(() => useCreateInvoice(), { wrapper })

      result.current.mutate(mockInvoiceData)

      await waitFor(() => {
        expect(result.current.isPending).toBe(true)
      })
    })

    test('sets isPending to false after completion', async () => {
      mockApi.postInvoices.mockResolvedValue({
        status: 200,
        data: mockCreatedInvoice,
      })

      const { result } = renderHook(() => useCreateInvoice(), { wrapper })

      await result.current.mutateAsync(mockInvoiceData)

      await waitFor(() => {
        expect(result.current.isPending).toBe(false)
      })
    })
  })
})
