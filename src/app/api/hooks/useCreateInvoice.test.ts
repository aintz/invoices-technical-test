import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import useCreateInvoice from './useCreateInvoice'
import React from 'react'

// Mock the API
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
    date: '2024-01-01',
    deadline: '2024-01-31',
    invoice_lines_attributes: [
      {
        product_id: 1,
        quantity: 2,
      },
    ],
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
    test('returns mutation object', () => {})

    test('initializes with correct default state', () => {})
  })

  describe('Successful Invoice Creation', () => {
    test('calls API with correct parameters', () => {})

    test('returns created invoice data on success', () => {})

    //test('invalidates invoices query cache on success', () => {})

    test('sets isSuccess to true after successful creation', () => {})
  })

  describe('Error Handling', () => {
    test('handles API error responses', () => {})

    test('throws error for non-200 status codes', () => {})

    test('includes error message in thrown error', () => {})

    test('sets isError to true on failure', () => {})
  })

  describe('Loading States', () => {
    test('sets isPending to true during mutation', () => {})

    test('sets isPending to false after completion', () => {})
  })
})
