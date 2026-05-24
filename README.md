# VIN Decoder Demo

[Русская версия](README.ru.md)

This is a demo version of a VIN lookup application that uses the public NHTSA vPIC API.

The project demonstrates a basic flow: a user enters a VIN, the app validates the input, sends a request through a local API route, and displays the returned vehicle data on the same page.

## Project Status

This is a demo, not a production-ready service.

The current version includes:

- a main page with a VIN search form;
- client-side VIN validation;
- a server route at `/api/vin/[vin]` for NHTSA requests;
- display of key vehicle data;
- loading and error states.

Not implemented yet:

- search history;
- saved results;
- advanced filtering and data comparison;
- full rendering of every NHTSA field;
- production monitoring and logging.

## Data Source

Vehicle data is loaded from the public NHTSA vPIC API:

```text
https://vpic.nhtsa.dot.gov/api/
```

Used endpoint:

```text
DecodeVinValuesExtended/{vin}?format=json
```

The API does not require an API key.

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS

## Project Structure

```text
app/
  api/vin/[vin]/route.ts  # local route for NHTSA requests
  layout.tsx              # base application layout
  page.tsx                # main page
widgets/
  Input.tsx               # search form and result rendering
  Title.tsx               # main page heading
```

## Demo Limitations

Results depend on the data returned by NHTSA. Some VINs can return incomplete fields, warnings, or service messages. This demo displays only a small set of useful fields, while the full response is kept in the server JSON response as `raw` for future UI expansion.
