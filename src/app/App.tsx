import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

import InvoicesPage from './components/InvoicesPage'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './lib/queryClient'

function App() {
  /**
   * import InvoiceShow from './components/InvoiceShow'
       
   *      <Route path="/invoice/:id" Component={InvoiceShow} />
   */
  return (
    <QueryClientProvider client={queryClient}>
      <div className="px-5">
        <Router>
          <Routes>
            <Route path="/" Component={InvoicesPage} />
          </Routes>
        </Router>
      </div>
    </QueryClientProvider>
  )
}

export default App
