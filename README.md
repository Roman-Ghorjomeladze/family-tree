# Family Tree

A full-stack application for building, managing, and visualizing family trees. Built with a modern tech stack featuring a NestJS backend API and a React frontend.

## 🎬 Demo

![Demo](assets/demo.gif)

## 🚀 Features

- **User Authentication & Authorization** - Secure login and role-based access control
- **Family Tree Management** - Create, edit, and manage family tree structures
- **Family Members** - Add and manage detailed person profiles
- **Relationships** - Define and visualize different types of family relationships
- **Visual Canvas** - Interactive visualization of family trees using graph layouts
- **Multi-language Support** - Internationalization (I18n) support for multiple languages
- **Collaboration** - Collaboration features for shared family trees
- **GEDCOM Support** - Import/export family tree data in GEDCOM format
- **Search** - Powerful search across family members and trees
- **Notifications** - Real-time notifications and updates
- **Media Management** - Upload and manage photos and media files
- **Blog/Articles** - Share family stories and articles
- **Admin Dashboard** - Administrative tools and management interface

## 📋 Prerequisites

- **Node.js** >= 18.x
- **pnpm** >= 10.x (package manager)
- **Docker** (optional, for running services)
- **PostgreSQL** and **Neo4j** (for database support)

## 🏗️ Technology Stack

### Backend
- **NestJS 11** - Progressive Node.js framework
- **PostgreSQL** - Relational database
- **Neo4j** - Graph database for relationship mapping
- **TypeORM** - ORM for database operations
- **JWT** - Authentication and authorization
- **Passport** - Authentication middleware
- **Socket.io** - Real-time communication
- **Swagger** - API documentation

### Frontend
- **React 19** - UI library
- **Vite** - Build tool and dev server
- **React Router 7** - Client-side routing
- **React Query** - Data fetching and caching
- **Zustand** - State management
- **i18next** - Internationalization
- **XY Flow** - Graph visualization
- **Axios** - HTTP client
- **Tailwind CSS** - Styling (inferred from project structure)

### Monorepo & Development
- **pnpm Workspaces** - Package management
- **Turbo** - Monorepo task orchestrator
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript** - Type safety

## 📁 Project Structure

```
family-tree/
├── apps/
│   ├── api/                    # NestJS Backend API
│   │   ├── src/
│   │   │   ├── modules/        # Feature modules
│   │   │   │   ├── auth/       # Authentication
│   │   │   │   ├── persons/    # Person management
│   │   │   │   ├── relations/  # Family relationships
│   │   │   │   ├── trees/      # Family tree management
│   │   │   │   ├── gedcom/     # GEDCOM import/export
│   │   │   │   ├── collaboration/
│   │   │   │   ├── notifications/
│   │   │   │   ├── media/      # Media management
│   │   │   │   ├── search/     # Search functionality
│   │   │   │   └── ...
│   │   │   ├── database/       # Database configuration
│   │   │   └── common/         # Shared utilities
│   │   └── test/               # E2E tests
│   │
│   └── web/                    # React Frontend
│       ├── src/
│       │   ├── components/     # Reusable components
│       │   ├── features/       # Feature modules
│       │   ├── hooks/          # Custom React hooks
│       │   ├── services/       # API client services
│       │   ├── stores/         # Zustand stores
│       │   ├── routes/         # Route definitions
│       │   ├── types/          # TypeScript types
│       │   ├── utils/          # Utility functions
│       │   └── i18n/           # i18n configuration
│       └── public/
│           └── locales/        # Translation files
│
├── packages/                   # Shared packages
│   ├── shared-types/          # Shared TypeScript types
│   ├── shared-utils/          # Shared utility functions
│   ├── tsconfig/              # TypeScript configurations
│   ├── eslint-config/         # ESLint configurations
│   └── ui/                    # Shared UI components
│
├── docker/                    # Docker configuration
├── pnpm-workspace.yaml        # Workspace configuration
├── turbo.json                 # Turbo configuration
├── pnpm-lock.yaml            # Dependency lock file
└── package.json              # Root package configuration
```

## 🚀 Getting Started

### 1. Installation

Clone the repository and install dependencies:

```bash
# Install pnpm (if not already installed)
npm install -g pnpm

# Install dependencies
pnpm install
```

### 2. Set Up Environment Variables

Create `.env` file in the root directory with the following variables:

```env
# API Configuration
API_PORT=3000
API_HOST=localhost

# Database - PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/family_tree

# Database - Neo4j
NEO4J_URI=bolt://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=password

# JWT
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRATION=24h

# Frontend
VITE_API_URL=http://localhost:3000/api
```

### 3. Start Development Servers

Start all development servers (API and Web):

```bash
pnpm dev
```

Or start individual services:

```bash
# Start only the API
pnpm dev:api

# Start only the web app
pnpm dev:web
```

The applications will be available at:
- **Web**: `http://localhost:5173` (Vite default)
- **API**: `http://localhost:3000`
- **Swagger Docs**: `http://localhost:3000/api/docs`

### 4. Build for Production

```bash
# Build all packages
pnpm build

# Build only API
pnpm build:api

# Build only Web
pnpm build:web
```

## 📦 Available Scripts

### Development
- `pnpm dev` - Start all services in development mode
- `pnpm dev:api` - Start API in development mode
- `pnpm dev:web` - Start Web in development mode

### Building
- `pnpm build` - Build all packages for production
- `pnpm build:api` - Build API only
- `pnpm build:web` - Build Web only

### Testing
- `pnpm test` - Run all tests
- `pnpm test:e2e` - Run end-to-end tests

### Code Quality
- `pnpm lint` - Run ESLint on all packages
- `pnpm format` - Format code with Prettier

### Maintenance
- `pnpm clean` - Clean build artifacts and node_modules

## 🐳 Docker Setup

Run services using Docker (if configured):

```bash
cd docker
docker-compose up
```

## 📚 Database Migrations

If using TypeORM with database migrations:

```bash
# Generate a new migration
pnpm run migration:generate -n MigrationName

# Run migrations
pnpm run migration:run

# Revert last migration
pnpm run migration:revert
```

## 🔐 Authentication

The application uses JWT-based authentication with Passport. Protected routes require a valid JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

## 🌍 Internationalization (i18n)

The web app supports multiple languages through i18next. Translation files are located in:

```
apps/web/public/locales/
├── en/
├── ka/
├── ru/
└── tr/
```

Add new languages by creating a new directory with the language code and translation files.

## 📐 API Documentation

API documentation is automatically generated with Swagger. Access it at:

```
http://localhost:3000/api/docs
```

## 🧪 Testing

### Run all tests
```bash
pnpm test
```

### Watch mode (during development)
```bash
# For web app
cd apps/web
pnpm test:watch
```

## 🤝 Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit changes (`git commit -m 'Add amazing feature'`)
3. Push to branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## 📝 Code Style

This project uses:
- **ESLint** for code linting
- **Prettier** for code formatting
- **TypeScript** for type safety

Run format and lint commands before submitting PRs:

```bash
pnpm format
pnpm lint
```

## 🐛 Troubleshooting

### Port Already in Use
If ports are already in use, modify the port in configuration files:
- **Web**: `apps/web/vite.config.ts`
- **API**: `.env` or `nest-cli.json`

### Database Connection Issues
- Ensure PostgreSQL and Neo4j services are running
- Check database credentials in `.env`
- Verify network connectivity

### Dependencies Not Resolving
```bash
# Clear cache and reinstall
pnpm clean
pnpm install
```

## 👥 Support

For issues and questions:
- Open an issue on GitHub
- Contact the development team
- Check existing documentation

## 🎯 Roadmap

- [ ] Advanced relationship mapping
- [ ] Timeline view for family events
- [ ] DNA connection features
- [ ] Mobile app
- [ ] Advanced analytics and reporting
- [ ] Real-time collaboration enhancements

---

**Happy coding! 🎉**
