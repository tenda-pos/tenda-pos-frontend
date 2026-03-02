# Tenda POS Frontend

The frontend application for Tenda POS, built with Vue 3.

## Features

- Vue 3 with Composition API
- TypeScript support
- Pinia for state management
- Vue Router for navigation
- Tailwind CSS for styling
- Vite for build tooling
- Offline support with IndexedDB
- Progressive Web App capabilities

## Prerequisites

- Node.js 20.19.0+ or 24.13.0+
- pnpm 9.0.0+

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd tenda-pos-frontend

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env
```

## Development

```bash
# Start development server
pnpm run dev

# Type checking
pnpm run type-check

# Lint code
pnpm run lint
```

## Build

```bash
# Build for production
pnpm run build

# Preview production build
pnpm run preview
```

## Docker Development

```bash
# Build and start with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Environment Variables

See `.env.example` for all available environment variables.

## Scripts

- `pnpm run dev` - Start development server
- `pnpm run build` - Build for production
- `pnpm run preview` - Preview production build
- `pnpm run type-check` - Run TypeScript type checking
- `pnpm run lint` - Lint code
- `pnpm run version:update` - Update version constants

## Project Structure

```
src/
├── components/     # Reusable Vue components
├── layouts/        # Layout components
├── pages/          # Page components
├── stores/         # Pinia stores
├── services/       # API services
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
└── assets/         # Static assets
```

## License

[License information]