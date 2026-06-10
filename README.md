# Dynamic Form Analytics

Full stack assignment project built with React, TypeScript, Tailwind CSS, Formik, Zod, Express.js, and MongoDB.

## Features Implemented

- Admin form builder with dynamic text, number, select, and multi-select fields
- Unique shareable public URL for every form
- Public dynamic form renderer using the backend schema
- Formik forms with Zod validation on the frontend
- Express validation for required fields, number values, and select options
- Flexible MongoDB response storage as key-value answers
- Dynamic response table with schema-based columns
- Backend analytics engine for total submissions, select distributions, most selected options, and numeric averages
- Responsive dashboard UI with reusable components, loading states, errors, empty states, hover transitions, and chart interactions
- Local storage caching on query data to reduce unnecessary API calls
- Seed data with 3 form types and 6 varied responses

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Formik, Zod, React Query, Recharts
- Backend: Express.js, MongoDB, Mongoose, Zod
- Architecture: feature-based frontend folders and separated backend routes/controllers/models/utils

## Folder Structure

```txt
client/
  src/
    app/           App state and screen routing
    components/    Reusable layout and UI primitives
    features/      Builder, dashboard, forms, public form, responses, analytics
    lib/           API client, caching, validation helpers
    types/         Shared frontend types
server/
  config/          MongoDB connection
  controllers/     Request handlers
  middleware/      Async and error middleware
  models/          Mongoose Form and Response models
  routes/          API route definitions
  seeds/           Assignment seed data
  utils/           Slug, validation, analytics helpers
```

## Data Flow

1. Admin creates a form schema from the builder.
2. Express validates and saves the schema in the `forms` collection.
3. The backend returns a unique `slug`, used as `/forms/:slug`.
4. Public users open the shareable URL and the frontend fetches the schema.
5. Formik renders fields dynamically and Zod validates values before submit.
6. Express validates again and stores answers in the `responses` collection.
7. Response viewer and analytics pages fetch backend-generated data for the selected form.

## API Routes

```txt
GET    /api/health
GET    /api/forms
POST   /api/forms
GET    /api/forms/:slug
POST   /api/forms/:slug/responses
GET    /api/forms/:slug/responses
GET    /api/forms/:slug/analytics
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from the example:

```bash
cp .env.example .env
```

3. Make sure MongoDB is running locally, or update `MONGO_URI` in `.env`.

4. Seed the assignment data:

```bash
npm run seed
```

5. Run frontend and backend together:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173` and backend runs at `http://localhost:5000`.

## Verification

```bash
npm run build
```

The build runs TypeScript checks and creates the production frontend bundle.
