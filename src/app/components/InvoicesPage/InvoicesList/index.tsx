import { useEffect, useCallback } from 'react' // Removed useState
import InvoiceTable from './InvoiceTable'
import TableNavigation from './TableNavigation'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useGetInvoices from 'app/api/hooks/useGetInvoices'
import { useContext } from 'react'
import { InvoicesContext } from '..'

const InvoicesList = (): React.ReactElement => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const pageFromUrl = searchParams.get('page')
    ? Number(searchParams.get('page'))
    : 1

  const { filter, sort } = useContext(InvoicesContext)

  const { data, isLoading, isError } = useGetInvoices({
    page: pageFromUrl,
    per_page: 10,
    filter: filter.length > 0 ? JSON.stringify(filter) : undefined,
  })

  const invoicesList = data?.invoices || []
  const totalPages = data?.pagination?.total_pages || 1

  const currentPage = pageFromUrl

  useEffect(() => {
    if (!isLoading && totalPages > 0) {
      if (isNaN(pageFromUrl) || currentPage < 1) {
        navigate(`/?page=1`, { replace: true })
      } else if (currentPage > totalPages) {
        navigate(`/?page=${totalPages}`, { replace: true })
      }
    }
  }, [currentPage, totalPages, isLoading, navigate])

  const handleNavigation = useCallback(
    (direction: 'next' | 'previous') => {
      if (
        (direction === 'next' && currentPage === totalPages) ||
        (direction === 'previous' && currentPage === 1)
      ) {
        return
      }
      const nextPage = direction === 'next' ? currentPage + 1 : currentPage - 1
      navigate(`/?page=${nextPage}`)
    },
    [currentPage, totalPages, navigate]
  )

  return (
    <>
      {isLoading && <p>Loading...</p>}
      {isError && <p style={{ color: 'red' }}>'Failed to load invoices'</p>}

      {!(isLoading || isError) && (
        <>
          <InvoiceTable invoicesList={invoicesList}></InvoiceTable>
          <TableNavigation
            page={currentPage}
            totalPages={totalPages}
            handleNavigation={handleNavigation}
          ></TableNavigation>
        </>
      )}
    </>
  )
}

export default InvoicesList
