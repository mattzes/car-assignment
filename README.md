# Car Assignment App

A Next.js web application for calculating vehicle assignments for transporting youth and supervisors.

## Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

- Calculate minimum number of vehicles needed
- Assign supervisors to vehicles
- Distribute trips evenly among supervisors
- Manage supervisor data (name, seats, trip count)
- Configure event settings (who is present, MTF permissions)
- Store data locally in JSON format (saved in `data.json` in the project root)

## Data Storage

The application stores all data in a `data.json` file in the project root directory. This file contains:
- Supervisor information (name, seats, MTF permission, trip count)
- Vehicle configurations
- Number of youth (passengers)

The data is automatically saved when you click "Daten speichern" or after a calculation is performed.

