# eGov Task Management System - Deployment Guide

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Docker/Podman Setup](#dockerpodman-setup)
4. [Environment Variables](#environment-variables)
5. [Database Setup](#database-setup)
6. [Production Deployment](#production-deployment)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### System Requirements

- **Node.js**: 18.x or higher
- **PostgreSQL**: 14.x or higher
- **npm**: 9.x or higher

### For Docker/Podman Deployment

- **Docker**: 24.x or higher, OR
- **Podman**: 4.x or higher
- **Docker Compose**: 2.x or higher

---

## Local Development Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd sdlc-web-egov
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Edit `.env` with your local database credentials:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/egov?schema=public"
NEXTAUTH_SECRET="your-secure-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### Step 4: Generate Prisma Client

```bash
npx prisma generate
```

### Step 5: Run Database Migrations

Apply the database schema:

```bash
npx prisma migrate dev --name init
```

Or push the schema directly (for development only):

```bash
npx prisma db push
```

### Step 6: Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Creating Initial Admin User

After setup, create an initial supervisor account using the API:

```bash
curl -X POST http://localhost:3000/api/v1/supervisor/officers \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123",
    "name": "System Administrator",
    "role": "supervisor"
  }'
```

**Note**: The first request endpoint does not require authentication, but subsequent supervisor endpoints do.

---

## Docker/Podman Setup

### Option 1: Using Docker Compose (Recommended)

Create a `docker-compose.yml` file in the project root:

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:14-alpine
    container_name: egov-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: egov
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Next.js Application
  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: egov-app
    environment:
      DATABASE_URL: "postgresql://postgres:postgres@postgres:5432/egov?schema=public"
      NEXTAUTH_SECRET: "${NEXTAUTH_SECRET}"
      NEXTAUTH_URL: "http://localhost:3000"
    ports:
      - "3000:3000"
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped
    volumes:
      - ./uploads:/app/uploads

volumes:
  postgres_data:
```

### Option 2: Manual Docker Build

#### Building the Image

```bash
docker build -t egov-app:latest .
```

#### Running the Container

```bash
docker run -d \
  --name egov-app \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://postgres:postgres@host.docker.internal:5432/egov?schema=public" \
  -e NEXTAUTH_SECRET="your-secret" \
  -e NEXTAUTH_URL="http://localhost:3000" \
  -v $(pwd)/uploads:/app/uploads \
  egov-app:latest
```

### Option 3: Using Podman

Podman is compatible with Docker commands:

```bash
# Using podman-compose (if available)
podman-compose up -d

# Or manually
podman build -t egov-app:latest .
podman run -d --name egov-app -p 3000:3000 egov-app:latest
```

### Dockerfile

Create a `Dockerfile` in the project root:

```dockerfile
# Stage 1: Dependencies
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# Stage 2: Builder
FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# Stage 3: Runner
FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma

USER nextjs

EXPOSE 3000
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

**Note**: For standalone output, add this to `next.config.js`:

```javascript
module.exports = {
  output: 'standalone',
}
```

### Docker Compose with Production Optimizations

Enhanced `docker-compose.yml` for production:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    container_name: egov-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-postgres}
      POSTGRES_DB: egov
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: egov-app
    environment:
      DATABASE_URL: "postgresql://postgres:${POSTGRES_PASSWORD:-postgres}@postgres:5432/egov?schema=public"
      NEXTAUTH_SECRET: "${NEXTAUTH_SECRET}"
      NEXTAUTH_URL: "${NEXTAUTH_URL}"
    ports:
      - "3000:3000"
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped
    volumes:
      - uploads:/app/uploads

volumes:
  postgres_data:
  uploads:
```

Start the production stack:

```bash
# Set required environment variables
export NEXTAUTH_SECRET="$(openssl rand -base64 32)"
export NEXTAUTH_URL="https://your-domain.com"
export POSTGRES_PASSWORD="your-secure-password"

# Start containers
docker-compose up -d --build
```

---

## Environment Variables

### Required Variables

| Variable           | Description                              | Example                                               |
|--------------------|------------------------------------------|-------------------------------------------------------|
| DATABASE_URL       | PostgreSQL connection string            | postgresql://user:pass@host:5432/db                   |
| NEXTAUTH_SECRET    | Secret for JWT signing (generate new)   | Run: openssl rand -base64 32                          |
| NEXTAUTH_URL       | Base URL for app                        | http://localhost:3000 or https://your-domain.com      |

### Optional Variables

| Variable            | Description                     | Default          |
|---------------------|---------------------------------|------------------|
| NODE_ENV            | Node environment               | development     |
| PORT                | Application port               | 3000            |

### Generating NEXTAUTH_SECRET

```bash
# Using OpenSSL
openssl rand -base64 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Database URL Format

```
postgresql://[username]:[password]@[host]:[port]/[database]?[options]
```

Example:
```
postgresql://postgres:password@localhost:5432/egov?schema=public
```

---

## Database Setup

### Initial Migration

For a fresh database:

```bash
# Development
npx prisma migrate dev --name init

# Production
npx prisma migrate deploy
```

### Seeding Data

Create a seed file at `prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create supervisor
  const hashedPassword = await bcrypt.hash('admin123', 10)
  await prisma.officer.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      name: 'System Administrator',
      role: 'supervisor',
    },
  })

  // Create sample categories
  await prisma.category.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'KTP Application',
      description: 'Apply for new or renewed KTP',
      deadlineDays: 14,
      requiredDocuments: ['KK', 'Photo'],
    },
  })

  console.log('Seed completed')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

Run the seed:

```bash
npx prisma db seed
```

Add to `package.json`:

```json
{
  "prisma": {
    "seed": "npx ts-node --compiler-options '{\"module\":\"CommonJS\"}' prisma/seed.ts"
  }
}
```

### Resetting Database

**Warning**: This deletes all data!

```bash
npx prisma migrate reset
```

Or:

```bash
npx prisma db push --force-reset
```

---

## Production Deployment

### Step 1: Prepare Environment

```bash
# Clone repository
git clone <repo-url> /var/www/egov
cd /var/www/egov

# Install production dependencies
npm ci

# Generate Prisma client
npx prisma generate
```

### Step 2: Build Application

```bash
npm run build
```

### Step 3: Configure Environment

Set production environment variables:

```bash
export NEXTAUTH_SECRET="<generated-secret>"
export NEXTAUTH_URL="https://your-domain.com"
export DATABASE_URL="postgresql://user:pass@db-host:5432/egov?schema=public"
```

### Step 4: Run Migrations

```bash
npx prisma migrate deploy
```

### Step 5: Start Application

Using PM2 for process management:

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start npm --name egov-app -- start

# Or start directly
npm run start
```

### Step 6: Configure Reverse Proxy

For Nginx as reverse proxy:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Step 7: Set Up SSL (Let's Encrypt)

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com
```

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use secure database credentials
- [ ] Configure NEXTAUTH_SECRET with secure random value
- [ ] Use HTTPS in NEXTAUTH_URL
- [ ] Configure firewall rules
- [ ] Set up database backups
- [ ] Configure log rotation
- [ ] Set up monitoring

---

## Troubleshooting

### Database Connection Issues

**Error**: `ECONNREFUSED` or connection timeout

**Solutions**:
1. Verify PostgreSQL is running:
   ```bash
   # Docker
   docker ps | grep postgres
   
   # Local
   pg_isready -h localhost -p 5432
   ```

2. Check DATABASE_URL format
3. Verify firewall allows connection

### Prisma Client Issues

**Error**: `Unknown database provider`

**Solutions**:
```bash
npx prisma generate
```

### Port Already in Use

**Error**: `EADDRINUSE`

**Solutions**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

### Migration Errors

**Error**: Database schema out of sync

**Solutions**:
```bash
# Check current state
npx prisma migrate status

# Reset migrations (development only)
npx prisma migrate reset
```

### Authentication Errors

**Error**: `Session token expired`

**Solutions**:
1. Clear browser cookies
2. Verify NEXTAUTH_SECRET is consistent
3. Check NEXTAUTH_URL matches current domain

### Build Errors

**Error**: Module not found

**Solutions**:
```bash
# Clean cache and reinstall
rm -rf .next node_modules
npm ci
npm run build
```

### Docker Build Failures

**Error**: Permission denied

**Solutions**:
```bash
# Fix ownership
sudo chown -R $(id -u):$(id -g) .
```

---

## Security Recommendations

1. **Never commit secrets** - Use `.env` files, never commit to git
2. **Rotate secrets** - Change NEXTAUTH_SECRET periodically
3. **Database security** - Use strong passwords, restrict remote access
4. **HTTPS only** - Always use TLS in production
5. **Rate limiting** - Implement for public endpoints
6. **Backups** - Regular automated database backups

---

## Monitoring & Logging

### Application Logs

```bash
# Using PM2
pm2 logs egov-app

# Using Docker
docker logs egov-app -f
```

### Database Logs

```bash
# Docker
docker logs egov-postgres

# Local PostgreSQL
tail -f /var/log/postgresql/postgresql-14-main.log
```

---

## Version History

- v1.0 (April 2026) - Initial deployment documentation