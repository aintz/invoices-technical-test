import { Button } from 'react-bootstrap'
import { ArrowRight, ArrowLeft } from 'react-bootstrap-icons'
export default function TableNavigation({
  page,
  totalPages,
  handleNavigation,
}: {
  page: number
  totalPages: number
  handleNavigation: (direction: 'next' | 'previous') => void
}) {
  return (
    <nav aria-label="Page navigation buttons">
      <ul className="pagination">
        <li className="page-item">
          <Button
            disabled={page === 1}
            className="page-link"
            onClick={() => handleNavigation('previous')}
            variant="secondary"
          >
            <ArrowLeft className="me-2" size={20} />
            Previous
          </Button>
        </li>
        <li>
          Page {page} of {totalPages}
        </li>
        <li className="page-item">
          <Button
            variant="secondary"
            disabled={page === totalPages}
            className="page-link"
            onClick={() => handleNavigation('next')}
          >
            Next
            <ArrowRight className="ms-2" size={20} />
          </Button>
        </li>
      </ul>
    </nav>
  )
}
