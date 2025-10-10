import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import TableNavigation from '../TableNavigation'

describe('TableNavigation Component', () => {
  test('should render the component', () => {
    render(
      <TableNavigation
        page={2}
        totalPages={5}
        handleNavigation={jest.fn()}
      ></TableNavigation>
    )
  })
  test('should show the navigation buttons and page info', () => {
    render(
      <TableNavigation
        page={2}
        totalPages={5}
        handleNavigation={jest.fn()}
      ></TableNavigation>
    )
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
    expect(screen.getByText('Page 2 of 5')).toBeInTheDocument()
  })

  test('should disable previous button on first page', () => {
    render(
      <TableNavigation
        page={1}
        totalPages={5}
        handleNavigation={jest.fn()}
      ></TableNavigation>
    )
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
  })

  test('should disable next button on last page', () => {
    render(
      <TableNavigation
        page={5}
        totalPages={5}
        handleNavigation={jest.fn()}
      ></TableNavigation>
    )
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  test('should enable both buttons on a middle page', () => {
    render(
      <TableNavigation
        page={3}
        totalPages={5}
        handleNavigation={jest.fn()}
      ></TableNavigation>
    )
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
  })

  test('should go to the next page when you click Next', () => {
    const handleNavigationMock = jest.fn()
    render(
      <TableNavigation
        page={2}
        totalPages={5}
        handleNavigation={handleNavigationMock}
      ></TableNavigation>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(handleNavigationMock).toHaveBeenCalledWith('next')
    expect(handleNavigationMock).toHaveBeenCalledTimes(1)
  })

  test('should go to the previous page when you click Previous', () => {
    const handleNavigationMock = jest.fn()
    render(
      <TableNavigation
        page={2}
        totalPages={5}
        handleNavigation={handleNavigationMock}
      ></TableNavigation>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
    expect(handleNavigationMock).toHaveBeenCalledWith('previous')
    expect(handleNavigationMock).toHaveBeenCalledTimes(1)
    //expect(screen.getByText('Page 3 of 5')).toBeInTheDocument()
  })
})
