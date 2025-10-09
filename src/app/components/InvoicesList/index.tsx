import { useApi } from 'api'
import { Invoice } from 'types'
import { useEffect, useCallback, useState } from 'react'
import InvoiceTable from './InvoiceTable'
import TableNavigation from './TableNavigation'
import { useNavigate, useSearchParams } from 'react-router-dom'

const InvoicesList = (): React.ReactElement => {
  const api = useApi()
  const navigate = useNavigate()

  const [searchParams] = useSearchParams()
  const pageFromUrl = searchParams.get('page')
    ? Number(searchParams.get('page'))
    : 1

  const [invoicesList, setInvoicesList] = useState<Invoice[]>([])
  const [page, setPage] = useState(pageFromUrl)
  const [totalPages, setTotalPages] = useState(1)
  const [isloading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await api.getInvoices({ per_page: 3, page })
      console.log('response', response)
      if (response.status < 200 || response.status >= 300) {
        throw new Error('Error fetching invoices')
      }
      const data = response.data
      const invoices = data?.invoices ?? []
      const totalPages = data?.pagination?.total_pages ?? 1
      setInvoicesList(invoices)
      setTotalPages(totalPages)
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('An unknown error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }, [api, page])

  useEffect(() => {
    fetchInvoices()
  }, [fetchInvoices])

  const handleNavigation = useCallback(
    (direction: 'next' | 'previous') => {
      if (
        (direction === 'next' && page === totalPages) ||
        (direction === 'previous' && page === 1)
      ) {
        return
      }
      const nextPage = direction === 'next' ? page + 1 : page - 1
      setPage(nextPage)
      navigate(`/?page=${nextPage}`)
    },
    [page, totalPages, navigate]
  )

  //need to improve loading and error ui
  return (
    <>
      {isloading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <InvoiceTable invoicesList={invoicesList}></InvoiceTable>
      <TableNavigation
        page={page}
        totalPages={totalPages}
        handleNavigation={handleNavigation}
      ></TableNavigation>
    </>
  )
}

export default InvoicesList
