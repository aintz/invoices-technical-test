import { useState, useEffect } from 'react'
import { useParams } from 'react-router'

import { useApi } from 'api'
import { Invoice } from 'types'
import useGetInvoiceDetails from 'app/api/hooks/useGetInvoiceDetails'

const InvoiceShow = () => {
  const { id } = useParams<{ id: string }>()

  const { data, isLoading, isError } = useGetInvoiceDetails({ id: Number(id) })

  const invoice = data as Invoice | undefined

  return (
    <div>
      <pre>{JSON.stringify(invoice ?? '', null, 2)}</pre>
    </div>
  )
}

export default InvoiceShow
