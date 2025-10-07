import App from './App'
import { render } from '@testing-library/react'
import { ApiProvider } from 'api'

test('App', () => {
  render(
    <ApiProvider>
      <App></App>
    </ApiProvider>
  )
})
