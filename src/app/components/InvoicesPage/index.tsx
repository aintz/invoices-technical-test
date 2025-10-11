import InvoicesList from './InvoicesList'
import InvoicesHeader from './InvoicesHeader'
import { createContext, useState } from 'react'

type InvoicesContextType = {
  filter: any[]
  setFilter: React.Dispatch<React.SetStateAction<any[]>>
  sort: string
  setSort: React.Dispatch<React.SetStateAction<string>>
}
const InvoicesContext = createContext<InvoicesContextType>({
  filter: [],
  sort: '',
  setFilter: () => {},
  setSort: () => {},
})

export default function InvoicesPage() {
  const [filter, setFilter] = useState<any[]>([])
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
