import { useContext, useState, useEffect, useCallback, useRef } from 'react'
import { InvoicesContext } from '../index'
import { ButtonGroup, Form } from 'react-bootstrap'
import { useNavigate, useSearchParams } from 'react-router-dom'

interface DateFilterConfig {
  fieldName: string
  displayName: string
}

export default function DateFilter({
  fieldName,
  displayName,
}: DateFilterConfig) {
  const { setFilter, resetCounter } = useContext(InvoicesContext)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const isResetting = useRef(false)
  const hasInitialized = useRef(false)

  const [fromDate, setFromDate] = useState(() => {
    const paramValue = searchParams.get(`${fieldName}_from`)
    return paramValue ? paramValue : ''
  })

  const [toDate, setToDate] = useState(() => {
    const paramValue = searchParams.get(`${fieldName}_to`)
    return paramValue ? paramValue : ''
  })

  const updateFilter = useCallback(() => {
    setFilter((prev) => {
      const otherFilters = prev.filter((filter) => filter.field !== fieldName)

      const newFilters = [...otherFilters]

      if (fromDate) {
        const date = new Date(fromDate)
        date.setDate(date.getDate() - 1)
        const adjustedFromDate = date.toISOString().split('T')[0]

        newFilters.push({
          field: fieldName,
          operator: 'gt',
          value: adjustedFromDate,
        })
      }

      if (toDate) {
        const date = new Date(toDate)
        date.setDate(date.getDate() + 1)
        const adjustedToDate = date.toISOString().split('T')[0]

        newFilters.push({
          field: fieldName,
          operator: 'lt',
          value: adjustedToDate,
        })
      }
      return newFilters
    })
  }, [fieldName, setFilter, fromDate, toDate])

  useEffect(() => {
    if (!hasInitialized.current && (fromDate || toDate)) {
      updateFilter()
      hasInitialized.current = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (resetCounter > 0) {
      isResetting.current = true
      setFromDate('')
      setToDate('')
    }
  }, [resetCounter])

  useEffect(() => {
    if (isResetting.current) {
      isResetting.current = false
    }

    if (!hasInitialized.current) {
      hasInitialized.current = true
      return
    }

    const urlFromDate = searchParams.get(`${fieldName}_from`) || ''
    const urlToDate = searchParams.get(`${fieldName}_to`) || ''

    if (urlFromDate === fromDate && urlToDate === toDate) {
      updateFilter()
      return
    }

    const params = new URLSearchParams(searchParams)

    updateFilter()

    if (fromDate) {
      params.set(`${fieldName}_from`, fromDate)
    } else {
      params.delete(`${fieldName}_from`)
    }

    if (toDate) {
      params.set(`${fieldName}_to`, toDate)
    } else {
      params.delete(`${fieldName}_to`)
    }

    params.set('page', '1')
    navigate(`/?${params.toString()}`, { replace: false })
  }, [fromDate, toDate, fieldName, navigate, searchParams, updateFilter])

  return (
    <div>
      <Form.Label className="mb-2 fw-semibold text-capitalize">
        {displayName}
      </Form.Label>
      <ButtonGroup className="d-flex flex-column gap-1">
        <div className="">
          <Form.Label htmlFor="fromDate" className="small text-muted mb-1">
            From
          </Form.Label>
          <Form.Control
            id="fromDate"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="segmented-control-button"
          />
        </div>

        <div className="">
          <Form.Label htmlFor="toDate" className="small text-muted mb-1">
            To
          </Form.Label>
          <Form.Control
            id="toDate"
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="segmented-control-button"
          />
        </div>
      </ButtonGroup>
    </div>
  )
}
