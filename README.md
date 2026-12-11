# StagePass - Event Ticket Booking System

StagePass is a full-stack event ticket booking application with a React frontend and a Node.js/Express backend. It supports user registration and login, event discovery and search, ticket booking and cancellation, and administrator event management.

## Live Demo

The StagePass frontend is deployed on Render: [Open StagePass](https://incubyte-event-ticket-booking-1.onrender.com).

## Features

### Users

- Register and log in with JWT-based authentication
- Browse upcoming events
- Search events by name, venue, category, date range, and price range
- View event details
- Select a ticket quantity and book tickets
- View, track, and cancel personal bookings

### Administrators

- View event and booking statistics
- Create, update, and delete events
- Add seats to existing events
- Manage the event catalogue

## Technology Stack

### Frontend

- React 19
- Vite 8
- React Router
- Tailwind CSS
- Axios
- Lucide React

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- JSON Web Tokens
- bcrypt
- Jest
- Supertest

## Repository Structure

```text
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   └── tests/
└── frontend/
    └── src/
```

## Prerequisites

- Node.js 20 or newer
- npm
- MongoDB Community Server or MongoDB Atlas

For local development, MongoDB must be listening on `127.0.0.1:27017`.

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/Arasavelli-Sai-Sankar/incubyte-event-ticket-booking.git
cd incubyte-event-ticket-booking
```

### 2. Configure the backend

Create `backend/.env` with the following values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/event_ticket_booking
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/event_ticket_booking_test
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Use a different and secure `JWT_SECRET` outside local development.

### 3. Install and run the backend

```bash
cd backend
npm install
npm run seed
npm run dev
```

The API will be available at `http://localhost:5000`.

### 4. Install and run the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in a browser.

The frontend uses `http://localhost:5000/api` by default. To override it, create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Demo Accounts

The seed script creates the following accounts:

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@stagepass.com` | `Admin123!` |
| User | `alex@stagepass.com` | `User123!` |

## Backend API

### Authentication

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Authenticated |

### Events

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/events` | Public |
| `GET` | `/api/events/search` | Public |
| `GET` | `/api/events/:id` | Public |
| `POST` | `/api/events` | Admin |
| `PUT` | `/api/events/:id` | Admin |
| `DELETE` | `/api/events/:id` | Admin |
| `POST` | `/api/events/:id/add-seats` | Admin |
| `POST` | `/api/events/:id/book` | Authenticated |

### Bookings

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/bookings/me` | Authenticated |
| `GET` | `/api/bookings/:id` | Owner or admin |
| `POST` | `/api/bookings/:id/cancel` | Booking owner |
| `GET` | `/api/bookings/admin/stats` | Admin |

## Testing

Run the backend test suite:

```bash
cd backend
npm test
```

Generate coverage:

```bash
cd backend
npm run test:coverage
```

Build and lint the frontend:

```bash
cd frontend
npm run build
npm run lint
```

The backend tests cover authentication, event management and search, booking rules, cancellation behavior, seat restoration, and API health.

See [TEST-REPORT.md](./TEST-REPORT.md) for the latest recorded test, build, and lint results.

## Business Rules

- Event codes are unique and normalized in the backend.
- Ticket quantities must be positive whole numbers.
- A booking cannot exceed the event's available seat count.
- Past or started events cannot be booked.
- Successful bookings store the ticket count, price per ticket, total price, booking date, user, event, and status.
- Only the booking owner can cancel a confirmed booking before the event starts.
- Cancelling a booking restores its tickets to the event.
- A cancelled booking cannot be cancelled again.

## Screenshots

### Home

![StagePass home page](screenshots/Home.png)

### Event search and filters

![StagePass event search and filters](screenshots/search-filter.png)

### Browse events

![StagePass events page](screenshots/events.png)

### Event details and booking

![StagePass event booking page](screenshots/event-details.png)

### Booking confirmation

![StagePass booking confirmation](screenshots/booking-confirm.png)

### Sign in

![StagePass sign-in page](screenshots/login.png)

### Admin dashboard

![StagePass admin dashboard](screenshots/admin-dashboard.png)

## My AI Usage

I used GitHub Copilot SDK in Visual Studio Code, ChatGPT and the Antigravity AI assistant while developing this assessment.

- Used AI to generate and refine boilerplate for the React application, Express routes, controllers, and Mongoose models.
- Used AI to draft Jest and Supertest cases for authentication, events, bookings, and cancellation behavior.
- Used AI to identify and troubleshoot integration issues in MongoDB, authentication, API routing, and the frontend build.
- Used AI to help structure the project documentation and identify assessment deliverable gaps.
- Used AI for code review, test execution, build validation, and lint warning investigation.

AI assistance improved development speed and helped surface edge cases and configuration problems that were less visible during manual implementation. I retained responsibility for reviewing changes, running tests and builds, selecting approaches, and verifying application behavior. Before submission, I also review the generated code and chat history for accuracy, credentials, and completeness.

## Submission Checklist

- [x] Public GitHub repository or Git bundle
- [x] Comprehensive project README
- [x] Final application screenshots
- [x] Backend test report
- [x] Complete AI conversation history in `prompts/`
- [x] My AI Usage section
- [x] All source changes committed
- [x] Deployed application link (Render)
