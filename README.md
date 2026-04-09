# Tasks SPA

Angular 19 + TypeScript + Bootstrap 5 single-page application for managing tasks via a REST API.

---

## Quick Start

### Prerequisites
- Node.js 18+
- Angular CLI: `npm install -g @angular/cli`

### Install & run
```bash
npm install
ng serve        # dev server → http://localhost:4200
ng build        # production build → dist/tasks-spa/
```

### Configure API base URL

**Development** — `src/environments/environment.development.ts`:
```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:5000',
};
```

**Production** — `src/environments/environment.ts`:
```ts
export const environment = {
  production: true,
  apiBaseUrl: 'https://your-api-host.example.com',
};
```

The proxy (`proxy.conf.json`) forwards `/api/*` → `http://localhost:5000` to avoid CORS in development.

---

## Project Structure

```
src/app/
├── features/
│   ├── task-list/          # List view: search, sort, paginate, delete
│   └── task-form/          # Create & Edit form (shared component, route-driven)
├── models/
│   └── task.model.ts       # Task, CreateTaskRequest, UpdateTaskRequest, ProblemDetails, ApiError
├── services/
│   └── task.service.ts     # HTTP: getTasks, getTask, createTask, updateTask, deleteTask
├── shared/
│   └── api-error/          # ProblemDetails error display component
├── app.ts                  # Root component + navbar
├── app.routes.ts           # Routes: /tasks, /tasks/new, /tasks/:id/edit
└── app.config.ts           # provideRouter + provideHttpClient
```

---

## Routes

| Path               | Description                  |
|--------------------|------------------------------|
| `/tasks`           | List with search & sort      |
| `/tasks/new`       | Create task                  |
| `/tasks/:id/edit`  | Edit existing task           |

---

## API Contract

```
GET    /api/tasks          ?q, sortBy, sortDir, page, pageSize  → PagedResult<Task>
GET    /api/tasks/:id                                           → Task
POST   /api/tasks          CreateTaskRequest                    → Task (201)
PUT    /api/tasks/:id      UpdateTaskRequest                    → Task
DELETE /api/tasks/:id                                          → 204
```

Errors must follow RFC 7807 ProblemDetails:
```json
{ "title": "...", "detail": "...", "status": 400, "errors": { "Title": ["Required"] } }
```

---

## Client-side Validation

| Field       | Rules                                                        |
|-------------|--------------------------------------------------------------|
| title       | Required, max 200 chars                                      |
| description | Optional, max 2000 chars                                     |
| dueDate     | Optional ISO date                                            |
| status      | Required; Pending / InProgress / Completed / Cancelled       |

---

## Key Features

- Debounced search (300 ms) mapped to `?q=`
- Due date sort toggle (asc/desc)
- Page-based pagination (20/page)
- Loading skeletons on list, spinners on buttons
- ProblemDetails error display with per-field validation errors
- Overdue row highlighting
- Lazy-loaded feature components
- Delete with confirmation dialog
