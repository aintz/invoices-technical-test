import { Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { useContext } from 'react'
import { InvoicesContext } from '..'

export default function ResetFilters() {
  const navigate = useNavigate()

  const { setFilter, setSort } = useContext(InvoicesContext)

  function handleReset() {
    setFilter([])
    setSort('')

    navigate('/?page=1')
  }

  return (
    <Button onClick={handleReset} variant="secondary">
      Reset filters
    </Button>
  )
}
