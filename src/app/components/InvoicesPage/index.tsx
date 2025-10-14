import InvoicesList from './InvoicesList'
import { createContext, useState } from 'react'
import Sidebar from './Sidebar'
import { Container, Row } from 'react-bootstrap'

type InvoicesContextType = {
  filter: any[]
  setFilter: React.Dispatch<React.SetStateAction<any[]>>
  sort: string
  setSort: React.Dispatch<React.SetStateAction<string>>
  resetCounter: number
  setResetCounter: React.Dispatch<React.SetStateAction<number>>
}
const InvoicesContext = createContext<InvoicesContextType>({
  filter: [],
  sort: '',
  resetCounter: 0,
  setResetCounter: () => {},
  setFilter: () => {},
  setSort: () => {},
})

export default function InvoicesPage() {
  const [filter, setFilter] = useState<any[]>([])
  const [sort, setSort] = useState('')
  const [resetCounter, setResetCounter] = useState(0)

  return (
    <InvoicesContext.Provider
      value={{
        filter,
        setFilter,
        sort,
        setSort,
        resetCounter,
        setResetCounter,
      }}
    >
      <main>
        <Container fluid className="vh-100">
          <Row className="h-100 flex-nowrap">
            <Sidebar />
            <InvoicesList />
          </Row>
        </Container>
      </main>
    </InvoicesContext.Provider>
  )
}

export { InvoicesContext }
