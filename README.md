# Task Manager API

A RESTful API built with **Node.js** and **Express 5** for managing projects and tasks. It provides project management, task status tracking, validation, filtering, sorting, pagination, and JSON file-based data persistence.

## Features

- Create, read, update, and delete projects.
- Create, read, update, and delete tasks.
- Manage task statuses: `open`, `in_progress`, and `done`.
- Set task priorities and due dates.
- Validate incoming request data.
- Filter and search tasks.
- Sort and paginate task results.
- View project and task statistics.
- Protect delete operations with API key authentication.
- Persist data using a JSON file.

## Technologies Used

- Node.js
- Express 5
- JavaScript (ES Modules)
- JSON File Storage

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Sumeya472/task-manager-api.git
```

### 2. Navigate to the project folder

```bash
cd task-manager-api
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory:

```env
PORT=3000
API_KEY=s3cret
DATA_FILE=data/db.json
```

### 5. Start the development server

```bash
npm run dev
```

The API will run at:

`http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API status |
| GET | `/projects` | Get all projects |
| POST | `/projects` | Create a project |
| GET | `/projects/:projectId` | Get a project |
| PATCH | `/projects/:projectId` | Update a project |
| DELETE | `/projects/:projectId` | Delete a project |
| GET | `/projects/:projectId/tasks` | Get project tasks |
| POST | `/projects/:projectId/tasks` | Create a task |
| GET | `/tasks` | Get all tasks |
| GET | `/tasks/:taskId` | Get a task |
| PATCH | `/tasks/:taskId` | Update a task |
| DELETE | `/tasks/:taskId` | Delete a task |
| GET | `/stats` | Get statistics |

## Authentication

Delete operations require an API key.

Add this header to your request:

```text
x-api-key: s3cret
```

## Project Structure

```text
task-manager-api/
├── data/
├── src/
│   ├── lib/
│   ├── middleware/
│   ├── routes/
│   ├── validators/
│   ├── app.js
│   ├── db.js
│   ├── errors.js
│   └── server.js
├── .env
├── .gitignore
├── package.json
└── README.md
```
