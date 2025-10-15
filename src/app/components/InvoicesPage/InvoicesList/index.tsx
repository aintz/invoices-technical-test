import { useEffect, useCallback, useState } from 'react' // Removed useState
import InvoiceTable from './InvoiceTable'
import TableNavigation from './TableNavigation'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useGetInvoices from 'app/api/hooks/useGetInvoices'
import { useContext } from 'react'
import { InvoicesContext } from '..'
import { Button, Col } from 'react-bootstrap'
import { PlusLg } from 'react-bootstrap-icons'
import CreateInvoiceOffpage from './CreateInvoiceOffpage'

const InvoicesList = (): React.ReactElement => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [show, setShow] = useState(false)

  const handleClose = () => setShow(false)
  const handleShow = () => setShow(true)

  const pageFromUrl = searchParams.get('page')
    ? Number(searchParams.get('page'))
    : 1

  const { filter, sort } = useContext(InvoicesContext)

  const filterString = filter.length > 0 ? JSON.stringify(filter) : undefined

  const { data, isLoading, isError } = useGetInvoices({
    page: pageFromUrl,
    per_page: 8,
    filter: filterString,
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
          <div className="table-header">
            <h2>
              {totalEntries}
              {Number(totalEntries) > 1 ? ' Invoices' : ' Invoice'}
            </h2>
            <Button variant="primary" onClick={handleShow}>
              <PlusLg className="me-2" />
              Create new invoice
            </Button>
          </div>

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
      <CreateInvoiceOffpage show={show} handleClose={handleClose} />
    </>
  )
}

export default InvoicesList
