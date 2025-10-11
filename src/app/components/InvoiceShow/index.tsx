import { useParams } from 'react-router'
import { Invoice } from 'types'
import useGetInvoiceDetails from 'app/api/hooks/useGetInvoiceDetails'
import { useNavigate } from 'react-router'
import { Card, Table, Row, Col, Badge, Button } from 'react-bootstrap'
import { ArrowLeftCircleFill } from 'react-bootstrap-icons'

const InvoiceShow = () => {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, isError } = useGetInvoiceDetails({ id: Number(id) })
  const invoice = data as Invoice | undefined
  const navigation = useNavigate()

  if (isLoading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: '200px' }}
      >
        <span className="visually-hidden">Loading...</span>
      </div>
    )
  }

  if (isError || !invoice) {
    return (
      <>
        <p>
          The requested invoice could not be found or an error occurred while
          loading it.
        </p>
        <Button variant="outline-primary" onClick={() => navigation('/')}>
          Back to Invoices
        </Button>
      </>
    )
  }

  const formatInvoiceTotal = (
    invoice: Invoice,
    type: 'price' | 'tax'
  ): string => {
    const total = invoice.invoice_lines.reduce(
      (acc, line) => acc + Number(type === 'price' ? line.price : line.tax),
      0
    )
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(total)
  }

  const formattedInvoice = invoicesList.map((invoice) => ({
    ...invoice,
    formattedTotal: formatInvoiceTotal(invoice, 'price'),
    formattedTax: formatInvoiceTotal(invoice, 'tax'),
  }))

  const calculateLineTotal = (quantity: number, price: string) => {
    return quantity * Number(price)
  }

  const calculateInvoiceTotal = () => {
    if (invoice.total) return Number(invoice.total)

    return (
      invoice.invoice_lines?.reduce((total, line) => {
        return total + calculateLineTotal(line.quantity, line.price)
      }, 0) || 0
    )
  }

  return (
    <div>
      <div>
        <div className="invoice-header">
          <div className="app-title">
            <button className="back-button" onClick={() => navigation('/')}>
              <ArrowLeftCircleFill size={20} /> Back to invoices
            </button>
            <h1>Invoice #{formattedInvoice.id}</h1>
          </div>
        </div>
      </div>

      <Row>
        <Col lg={6} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Invoice Details</h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-2">
                <Col sm={4}>
                  <strong>Invoice Date:</strong>
                </Col>
                <Col sm={8}>{formattedInvoice.date}</Col>
              </Row>
              <Row className="mb-2">
                <Col sm={4}>
                  <strong>Due Date:</strong>
                </Col>
                <Col sm={8}>{formattedInvoice.deadline}</Col>
              </Row>
              <Row className="mb-2">
                <Col sm={4}>
                  <strong>Status:</strong>
                </Col>
                <Col sm={8}>
                  <Badge
                    bg={formattedInvoice.finalized ? 'success' : 'danger'}
                    className="me-2"
                  >
                    {formattedInvoice.finalized
                      ? 'Finalized'
                      : ' Not Finalized'}
                  </Badge>
                  <Badge bg={formattedInvoice.paid ? 'success' : 'danger'}>
                    {formattedInvoice.paid ? 'Paid' : 'Unpaid'}
                  </Badge>
                </Col>
              </Row>
              <Row className="mb-2">
                <Col sm={4}>
                  <strong>Total Amount:</strong>
                </Col>
                <Col sm={8}>{formattedInvoice.total}</Col>
              </Row>
              {formattedInvoice.tax && (
                <Row className="mb-2">
                  <Col sm={4}>
                    <strong>Tax:</strong>
                  </Col>
                  <Col sm={8}>{formattedInvoice.tax}</Col>
                </Row>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Customer Information */}
        <Col lg={6} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Customer Information</h5>
            </Card.Header>
            <Card.Body>
              {formattedInvoice.customer ? (
                <>
                  <Row className="mb-2">
                    <Col sm={4}>
                      <strong>Name:</strong>
                    </Col>
                    <Col sm={8}>
                      {formattedInvoice.customer.first_name}{' '}
                      {formattedInvoice.customer.last_name}
                    </Col>
                  </Row>
                  <Row className="mb-2">
                    <Col sm={4}>
                      <strong>Address:</strong>
                    </Col>
                    <Col sm={8}>{formattedInvoice.customer.address}</Col>
                  </Row>
                  <Row className="mb-2">
                    <Col sm={4}>
                      <strong>City:</strong>
                    </Col>
                    <Col sm={8}>
                      {formattedInvoice.customer.city},{' '}
                      {formattedInvoice.customer.zip_code}
                    </Col>
                  </Row>
                  <Row className="mb-2">
                    <Col sm={4}>
                      <strong>Country:</strong>
                    </Col>
                    <Col sm={8}>
                      {formattedInvoice.customer.country} (
                      {formattedInvoice.customer.country_code})
                    </Col>
                  </Row>
                </>
              ) : (
                <p className="text-muted">No customer information available</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {formattedInvoice.invoice_lines &&
        formattedInvoice.invoice_lines.length > 0 && (
          <Row>
            <Col>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Line Items</h5>
                </Card.Header>
                <Card.Body className="p-0">
                  <Table responsive striped hover className="mb-0">
                    <thead className="table-dark">
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Unit</th>
                        <th>Unit Price</th>
                        <th>VAT Rate</th>
                        <th>Tax</th>
                        <th className="text-end">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formattedInvoice.invoice_lines.map((line) => (
                        <tr key={line.id}>
                          <td>
                            <div>
                              <strong>{line.label}</strong>
                              {line.product && (
                                <div className="text-muted small">
                                  Product ID: {line.product.id}
                                </div>
                              )}
                            </div>
                          </td>
                          <td>{line.quantity}</td>
                          <td>{line.unit}</td>

                          <td>
                            {formatCurrency(line.product?.unit_price || '0')}
                          </td>
                          <td>{line.vat_rate}%</td>
                          <td>{formatCurrency(line.tax)}</td>
                          <td className="text-end">
                            <strong>
                              {formatCurrency(
                                calculateLineTotal(line.quantity, line.price)
                              )}
                            </strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="table-light">
                      <tr>
                        <th colSpan={6} className="text-end">
                          Total:
                        </th>
                        <th className="text-end">
                          <strong>
                            {/*formatCurrency(calculateInvoiceTotal())*/}
                          </strong>
                        </th>
                      </tr>
                    </tfoot>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}
    </div>
  )
}

export default InvoiceShow
