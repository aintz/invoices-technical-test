
# Invoice Editor Prototype 

This project is a prototype focused on developing the core Invoice CRUD functionality (list, create, finalize, and delete) using the provided REST API.

**Goals:**

- Implement core features: List, Create, Finalize, and Delete.
- Focus on **code quality** and **user experience**.
- Identify potential **technical and feature improvements**.

## Technical implementation

**Testing**
To demonstrate my testing abilities, I focused on covering different aspects of the application — including hooks, components, navigation, and data display.

- TableNavigation: pagination logic
- InvoiceTable: core rendering and data display
- useCreateInvoice: hook testing 
- CreateInvoiceOffpage: form validation and submission flows

**State Management**
To maintain consistent state across the entire application, a global state was implemented using React Context. This state is also synchronized with the URL, allowing filters, pagination, and sort options to persist after page reloads and enabling shareable URLs.

Additionally, React Query is used for efficient server state management and caching.

- React Context for shared state (filters, sort, reset counter)
- URL persistence for filters, pagination, and sort using React Router DOM
- React Query for server state management



**Stack:** React (TypeScript), React Query, React bootstrap , Jest + React Testing Library


## Implemented Features


**Invoice List Management**

- Display invoices in a table with pagination
- Real-time data fetching with React Query for optimized caching
- Handles loading, success and error states for better UX with auto-dismiss (5 seconds)
- Calculates totals when invoice totals or taxes are null (from invoice lines) and applies currency formatting
- Visual status badges (Paid/Unpaid) for quick identification

**Filtering System**

Implemented a filtering sidebar with:

- Customer and product filter: multi-select with autocomplete and search
- Date Range Filters: "from" and "to" date pickers for invoice date and deadline
- Status Filters: radio buttons for finalized/paid status
- URL-based State: the filters persist in URL query parameters for shareable links
- Reset Functionality: button to clear all filters

**Sorting Capabilities**

- Display the filters on a sidebar
- Sortable columns for date and deadline
- Three-state sorting: Ascending → Descending → None
- Visual indicators (up/down/neutralarrows) for current sort state
- Sort state persist in URL query parameters for shareable links

**Create Invoice**

- Offcanvas interface for better UX
- Form validation: required fields (customer, date, deadline, product, quantity)
- Date validation (deadline cannot be before invoice date)
- Dynamic invoice lines (add/remove multiple products)
- Async autocomplete for customers and products with pagination
- Finalized and Paid toggles
- Displays success/error states with auto-dismiss (5s)
- Form reset on successful submission

**Invoice Preview & Management**

- Offcanvas preview opens when clicking on an invoice row
- The selected invoice row remains highlighted for better context
- Displays detailed invoice information
- Allows updating invoice status (Finalized/Paid)
- Delete functionality
- Confirmation modal for delete or updating finalized status for better ux
- Disables actions (delete, mark as paid/finalized) when restricted
- Success/error messages with auto-dismiss (5 seconds)


## Planned Improvements (Not Implemented Due to Time Constraints)

- Refactor some components to improve readability, organization, and reusability
- Show calculated total in the create invoice form as user adds products
- Real-time validation with specific error messages
- Review and improve accessibility for full keyboard navigation and screen reader support
- Add "Retry" button when operations fail
- Persist create invoice form to localStorage to prevent data loss
- Expand test coverage to the remaining parts of the application
- Implement responsive design
- Add optimistic updates and rollback features for smoother interactions
- Enable invoice editing directly in the preview view

All of these improvements could be implemented using the current technology stack but were not completed due to time constraints.
## Potential Improvements & Advanced Features

### Advanced Search

Current filters require users to know exactly which field to filter by (customer, product, date or deadline range). Users often want to just type "Jean 59355" and find invoices that includes this data.

**¿Why this feature would be useful?**
- **Speed**: single search box instead of configuring multiple filters
- **Flexibility**: possibility to search across multiple fields simultaneously
- **Discovery**: find invoices when you only remember partial information
- **User Experience**: more intuitive for non-technical users

**Potential Implementation**:

Add a global search input above the invoice table that allows users to search across all fields.

- Debounced input (300ms) to reduce API calls
- Search-as-you-type with dropdown suggestions
- Recent searches stored in localStorage
- Type indicators (invoice, customer, product)
- Keyboard navigation (↑↓ to navigate, Enter to select)

**¿What's missing?**

**1- No full-text search parameter on /invoices endpoint**

- Currently: must use structured filters with exact field names
- Needed: GET /invoices?query=Jane+Audi+59355
- Impact: requires multiple separate API calls (slow, complex)

**2-No search on related data (customer names, product names)**

- Currently: can only filter by customer_id, not customer name
- Needed: support for filter=[{"field":"customer.first_name","operator":"contains","value":"Jeanni"}]
- Impact: requires multiple separate API calls (slow, complex)

**3-Limited filter operators**

- Currently: only eq, gt, lt, in
- Needed: contains, starts_with, like for partial text matching
- Impact: can't search invoice ID by prefix (e.g., all invoices starting with "678")


### Invoice Sharing

Currently, invoices can only be viewed within the application. However, users often need to share them externally with customers or other applications by downloading the invoices as PDFs or sending them via email directly from the app.


**¿Why this feature would be useful?**

- Collaboration: enables sharing invoices directly with clients or between apps

- Efficiency: reduces users time allowing them to share the invoice by email from the app

- Professionalism: Generates consistent, branded PDF files

**Potential Implementation**

- Add a “Share” button inside the Offcanvas and on the item row with two actions: download as PDF and send by Email

- Opens a small modal to input recipient email(s) and an optional message

- Sends the generated PDF as an attachment

- Displays confirmation and error handling on completion

**Technical approach:**

- Usereact-pdf for PDF generation on the frontend
- Integrate a simple /send-invoice API endpoint to send via email

**¿What's missing?**

**1-No backend endpoint for email sending**

- Currently: API only supports CRUD operations on invoices

- Needed: no email send option on the API

- Impact: would require backend email service integration

**2-No standardized PDF generation endpoint**

- Currently: no pdf rendering

- Needed: server-side rendering for consistent layout and legal compliance

- Impact: requires server-side PDF templates or frontend-only PDF generation

**3-No attachments or file storage**

- Currently: no file persistence or upload capabilities

- Needed: temporary file storage for emailed PDFs

- Impact: would require a storage integration


### Other improvement ideas

**Total calculation**

Move the total invoice calculation to the backend to ensure data accuracy and consistency, rather than computing it on the front end. This value should be returned directly by the API.

Constraint: the current API does not provide this data, so backend implementation would be required.

**Optimistic updates**

Currently, delete/update operations wait for server response before UI updates. It would be usefuld because giving immediate feedback makes the app feel faster and more responsive, especially on slower connections.
Constraint: none — this can be implemented immediately using React Query.

**Bulk actions**

User might need to update the states (finalize/paid) or delete several invoices at once, this would save the user time when they need to perfom this actions on several invoices
Contraints: API support for bulk operations 

**Invoice Duplication**

Users often create similar invoices for recurring clients, creating this feature will reduce data entry time by copying existing invoices with pre-filled data.
Constraint: none — this can be implemented immediately
