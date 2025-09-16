# Blog Backend - AI Coding Agent Instructions

## Architecture Overview

This is a **NestJS blog backend** with PostgreSQL, focused on managing posts, categories, comments, and likes. The architecture follows NestJS modular patterns with TypeORM for database operations.

### Core Module Structure

- **BlogPostsModule**: Central module containing all blog-related functionality (posts, categories, comments, likes)
- **Single service pattern**: `BlogPostsService` handles all CRUD operations for related entities
- **Entity relationships**: Posts ↔ Categories (many-to-many), Posts → Comments/Likes (one-to-many)

## Key Development Patterns

### SOLID Principles Applied

- **Single Responsibility**: Methods have one clear purpose (e.g., `findPostById()` only finds, `incrementPostViews()` only increments)
- **Entity-first approach**: Return entities (`PostEntity`) instead of DTOs for internal operations to avoid unnecessary transformations
- **No side effects in queries**: Query methods like `findPostById()` don't modify data - use separate methods for actions
- **Separation of concerns**: Database operations, business logic, and validation are clearly separated

### Entity Management

- **Soft deletes**: Use `isActive: false` instead of hard deletes (see `removePost()`, `removeCategory()`)
- **Automatic slug generation**: Posts and categories auto-generate slugs from titles using `generateSlug()` from `src/common/utils/slug.util.ts`
- **Unique slug handling**: Use `generateUniqueSlug()` for collision resolution with numeric suffixes

### Status Management

- **Post status workflow**: `DRAFT` → `PUBLISHED` with automatic `publishedAt` timestamp
- **Status transitions**: Changing to `PUBLISHED` sets `publishedAt`, changing away from `PUBLISHED` clears it

### DTO Organization

```
src/blog-posts/dtos/
├── create-*.dto.ts, update-*.dto.ts    # CRUD operations
├── post-summary.dto.ts                 # List view data
├── post-detail.dto.ts                  # Full post view
├── posts-pagination.dto.ts             # Query parameters
└── categories/                         # Category-specific DTOs
```

### Database Query Patterns

- **Complex pagination**: Use QueryBuilder for filtered/sorted lists (see `findAllPosts()`)
- **Aggregated counts**: Include `likesCount`, `commentsCount` in list queries using SQL COUNT
- **Relation loading**: Use `leftJoinAndSelect` for eager loading, `relations` array for simple cases
- **Efficient updates**: Use `repository.increment()` for counters instead of loading full entities

### Method Design Principles

- **Pure query methods**: `findPostById()` returns data without side effects
- **Explicit action methods**: `incrementPostViews()`, `updatePost()` clearly indicate operations
- **Entity returns**: Internal methods return `PostEntity` for flexibility, DTOs only for API responses
- **Optional parameters**: Avoid boolean flags that change behavior - use separate methods instead

## Development Workflow

### Environment Setup

```bash
# Database (required first)
docker-compose up -d

# Development
npm run start:dev

# Available commands
npm run lint          # ESLint with auto-fix
npm run format        # Prettier formatting
npm test              # Jest unit tests
npm run test:e2e      # End-to-end tests
```

### Database Configuration

- **Docker PostgreSQL**: Auto-starts on port 5432 with persistent data in `./postgres/`
- **TypeORM sync**: `synchronize: true` in development (auto-schema updates)
- **Environment vars**: All DB config via `.env` file (see `src/app.module.ts`)

## Project-Specific Conventions

### Validation & Transformation

- **class-validator**: Extensive DTO validation with specific constraints (e.g., `@MinLength(5)` for titles)
- **class-transformer**: Use `@Type(() => Number)` for query parameters

### Error Handling

- **Specific exceptions**: Use `NotFoundException` for missing entities, `BadRequestException` for business logic violations
- **Existence checks**: Always verify related entities exist before operations (posts for comments/likes, categories for posts)

### Response Patterns

- **Consistent structure**: Controllers return `IBaseResponse<T>` with pagination metadata
- **Entity filtering**: Remove inactive items from responses (comments, categories)

## Integration Points

### External Dependencies

- **TypeORM**: Primary ORM with decorator-based entity definitions
- **class-validator/transformer**: Input validation and transformation
- **Docker Compose**: Database containerization with volume persistence

### Cross-Component Communication

- **Service exports**: `BlogPostsService` exported from module for potential reuse
- **Entity imports**: All entities exported from `src/blog-posts/entities/index.ts`
- **Shared utilities**: Common functions in `src/common/utils/` (slug generation)

## Authentication Context (Planned)

Based on `todo.md`, user roles and permissions are planned:

- Users can only modify their own posts/comments
- Admins have full CRUD access
- Consider `authorId` field in posts for ownership checks

## Critical Files for Understanding

- `src/blog-posts/blog-posts.service.ts`: Core business logic and database queries
- `src/blog-posts/entities/post.entity.ts`: Primary entity with all relationships
- `src/common/utils/slug.util.ts`: Slug generation logic used across entities
- `docker-compose.yml`: Database setup and configuration

When making changes, always consider the soft-delete pattern, slug uniqueness, and status workflow implications. Follow SOLID principles: keep methods focused on single responsibilities, avoid side effects in query operations, and use explicit method names that clearly indicate their purpose.
