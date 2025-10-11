import InvoicesList from './InvoicesList'
import InvoicesHeader from './InvoicesHeader'
import { createContext, useState } from 'react'

const InvoicesContext = createContext({
  filter: [],
  sort: '',
  setFilter: (filter: any) => {},
  setSort: (sort: string) => {},
})

export default function InvoicesPage() {
  const [filter, setFilter] = useState([])
  const [sort, setSort] = useState('')

  return (
    <InvoicesContext.Provider value={{ filter, setFilter, sort, setSort }}>
      <header>
        <InvoicesHeader />
      </header>
      <main>
        <InvoicesList />
      </main>
    </InvoicesContext.Provider>
  )
}

export { InvoicesContext }
