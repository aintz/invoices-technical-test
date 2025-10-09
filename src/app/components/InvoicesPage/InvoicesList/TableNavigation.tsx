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
          <button
            disabled={page === 1}
            className="page-link"
            onClick={() => handleNavigation('previous')}
          >
            Previous
          </button>
        </li>
        <li>
          Page {page} of {totalPages}
        </li>
        <li className="page-item">
          <button
            disabled={page === totalPages}
            className="page-link"
            onClick={() => handleNavigation('next')}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  )
}
