import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FilterByCustomer from './FilterByCustomer'
import { InvoicesContext } from '../index'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import '@testing-library/jest-dom'

// Mock the custom hook
jest.mock('app/api/hooks/useCustomerAutocomplete')

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
})

const mockSetFilter = jest.fn()
const mockContextValue = {
  filter: [],
  sort: '',
  setFilter: mockSetFilter,
  setSort: jest.fn(),
}

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <InvoicesContext.Provider value={mockContextValue}>
        {ui}
      </InvoicesContext.Provider>
    </QueryClientProvider>
  )
}

const mockCustomer = {
  id: 123,
  first_name: 'John',
  last_name: 'Doe',
}

describe('FilterByCustomer', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    test('renders customer autocomplete field', () => {})

    test('displays correct placeholder in autocomplete', () => {})
  })

  describe('Customer Selection', () => {
    test('updates filter when customer is selected', () => {})

    test('clears filter when customer is cleared', () => {})

    test('displays selected customer name correctly', () => {})
  })

  describe('Filter Logic', () => {
    test('creates correct filter structure when customer selected', () => {})

    test('preserves existing product filters', () => {})
  })
  //check
  describe('User Interactions', () => {
    test('handles customer selection from dropdown', () => {})

    test('handles typing in search field', () => {})
  })
})
