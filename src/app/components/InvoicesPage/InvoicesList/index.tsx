import { useEffect, useCallback } from 'react' // Removed useState
import InvoiceTable from './InvoiceTable'
import TableNavigation from './TableNavigation'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useGetInvoices from 'app/api/hooks/useGetInvoices'
import { useContext } from 'react'
import { InvoicesContext } from '..'
import { Col } from 'react-bootstrap'

const InvoicesList = (): React.ReactElement => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const pageFromUrl = searchParams.get('page')
    ? Number(searchParams.get('page'))
    : 1

  const { filter, sort } = useContext(InvoicesContext)

  const { data, isLoading, isError } = useGetInvoices({
    page: pageFromUrl,
    per_page: 8,
    filter: filter.length > 0 ? JSON.stringify(filter) : undefined,
    sort: sort,
  })

  const invoicesList = data?.invoices || []
  const totalPages = data?.pagination?.total_pages || 1
  const totalEntries =
    typeof data?.pagination?.total_entries === 'number'
      ? data.pagination.total_entries
      : 'Loading...'

  const currentPage = pageFromUrl

  useEffect(() => {
    if (!isLoading && totalPages > 0) {
      if (isNaN(pageFromUrl) || currentPage < 1) {
        const params = new URLSearchParams(searchParams)
        params.set('page', '1')
        navigate(`/?${params.toString()}`, { replace: true })
      } else if (currentPage > totalPages) {
        const params = new URLSearchParams(searchParams)
        params.set('page', String(totalPages))
        navigate(`/?${params.toString()}`, { replace: true })
      }
    }
  }, [currentPage, totalPages, isLoading, navigate, searchParams, pageFromUrl])

  const handleNavigation = useCallback(
    (direction: 'next' | 'previous') => {
      if (
        (direction === 'next' && currentPage === totalPages) ||
        (direction === 'previous' && currentPage === 1)
      ) {
        return
      }
      const nextPage = direction === 'next' ? currentPage + 1 : currentPage - 1
      const params = new URLSearchParams(searchParams)
      params.set('page', String(nextPage))
      navigate(`/?${params.toString()}`)
    },
    [currentPage, totalPages, navigate, searchParams]
  )

  return (
    <>
      <Col className="pt-4 pb-4 pr-4 pl-0 overflow-auto">
        <div className="table-container">
          <h2>{totalEntries} Invoices</h2>
          <InvoiceTable
            isLoading={isLoading}
            invoicesList={invoicesList}
            isError={isError}
          ></InvoiceTable>
          <TableNavigation
            page={currentPage}
            totalPages={totalPages}
            handleNavigation={handleNavigation}
          ></TableNavigation>
        </div>
      </Col>
    </>
  )
}

export default InvoicesList
