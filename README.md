# AngularCatalog

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.1.

## Project Structure

The application follows a clean, modular architecture:

```
src/app/
├── components/          # Feature components
│   ├── create-item/    # Item creation form
│   ├── item-detail/    # Detail view
│   ├── item-list/      # List view with filtering
│   └── ui/             # Reusable UI components
│       └── score-badge/
├── models/             # TypeScript interfaces and enums
├── services/           # Business logic and state
│   ├── data.service.ts
│   └── score.service.ts
├── app.routes.ts       # Route configuration
└── app.ts              # Root component
```

### Architecture Highlights

- **Signal-based reactivity** - Uses Angular 21's modern signal API
- **Standalone components** - No NgModules required
- **Reactive forms** - Type-safe form handling with validation
- **Service-based state management** - Centralized data management
- **Lazy-loaded routes** - Optimized bundle size

## Data Flow

The application uses a unidirectional data flow pattern:

```mermaid
graph TD
    A[User Action] --> B[Component]
    B --> C[DataService]
    C --> D[ScoreService]
    D --> C
    C --> E[Signal Update]
    E --> F[Computed Signals]
    F --> G[UI Re-render]
    C --> H[localStorage]
```

1. User interactions trigger component methods
2. Components delegate to services for business logic
3. Services update signals (reactive state)
4. Computed signals automatically recalculate
5. UI updates reactively based on signal changes
6. Data persists to localStorage automatically

## Quality Score Calculation

Each catalog item is automatically assigned a quality score (0-100) based on the completeness and richness of its data. This score determines whether an item can be approved (threshold: ≥75).

### Scoring Algorithm

| Criterion | Points | Condition |
|-----------|--------|-----------|
| **Base Score** | 40 | Always awarded |
| **Title Length** | +20 | Title has more than 12 characters |
| **Description Length** | +15 | Description has more than 60 characters |
| **Category** | +10 | Valid category is selected |
| **Tags (1+)** | +10 | At least one tag is provided |
| **Tags (2+)** | +5 | Two or more tags are provided |
| **Maximum** | 100 | Score is capped at 100 |

### Quality Bands

Scores are grouped into quality bands for visual representation:

- **Excellent** (90-100) - Complete, detailed items
- **Good** (75-89) - Well-documented items, eligible for approval
- **Fair** (60-74) - Basic items
- **Poor** (0-59) - Incomplete items

There is a 75-point approval threshold

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Local API Server

This project includes a minimal HTTP API server that exposes endpoints for reading and modifying catalog items.

### Starting the API Server

To start the API server on port 3000:

```bash
npm run api:start
```

For development with auto-reload:

```bash
npm run api:dev
```

To run both the Angular app and API server concurrently:

```bash
npm run dev
```

### API Endpoints

All endpoints are prefixed with `/api`:

- **GET /api/items** - List all items
  - Query params: `category`, `approved`, `search`
  - Example: `GET /api/items?category=Tech&approved=true`

- **GET /api/items/:id** - Get a single item by ID
  - Example: `GET /api/items/abc123`

- **POST /api/items** - Create a new item
  - Body: `{ "title": "...", "description": "...", "category": "Tech", "tags": ["tag1", "tag2"] }`

- **PUT /api/items/:id** - Update an item
  - Body: `{ "title": "...", "description": "...", "category": "...", "tags": [...] }`

- **DELETE /api/items/:id** - Delete an item
  - Example: `DELETE /api/items/abc123`

- **POST /api/items/:id/approve** - Approve an item (requires quality score ≥ 75)
  - Example: `POST /api/items/abc123/approve`

### Example Usage

Create a new item:

```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mechanical Keyboard",
    "description": "A high-quality mechanical keyboard with Cherry MX switches and RGB lighting.",
    "category": "Tech",
    "tags": ["keyboard", "gaming", "mechanical"]
  }'
```

List all items:

```bash
curl http://localhost:3000/api/items
```

### Data Persistence

Items are stored in memory and persisted to `data.json` in the project root. The file is automatically created and updated when items are added, modified, or deleted.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
