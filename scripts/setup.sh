#!/bin/bash
# ================================================================
# NyumbaHub — Setup & Deploy Script
# Usage: bash scripts/setup.sh
# ================================================================
set -e

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

info "NyumbaHub setup starting..."

# 1. Check dependencies
command -v docker >/dev/null 2>&1 || error "Docker not installed. Install from https://docs.docker.com/get-docker/"
command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1 || error "Docker Compose not installed."
info "Docker ✓"

# 2. Create .env from example
if [ ! -f .env ]; then
  cp .env.example .env
  warn ".env created from .env.example — please edit it with your real credentials before production use."
else
  info ".env already exists ✓"
fi

# 3. Create required directories
mkdir -p nginx/ssl logs
info "Directories created ✓"

# 4. Generate self-signed SSL for local development
if [ ! -f nginx/ssl/fullchain.pem ]; then
  warn "Generating self-signed SSL cert for local dev (replace with real cert for production)..."
  openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout nginx/ssl/privkey.pem \
    -out nginx/ssl/fullchain.pem \
    -subj "/C=KE/ST=Nairobi/L=Nairobi/O=NyumbaHub/CN=localhost" 2>/dev/null
  info "SSL cert generated ✓"
fi

# 5. Pull/build images
info "Building Docker images..."
docker compose build --no-cache

# 6. Start database first
info "Starting PostgreSQL and Redis..."
docker compose up -d postgres redis
sleep 5

# 7. Run migrations
info "Running database migrations..."
docker compose run --rm backend sh -c "
  PGPASSWORD=\$DB_PASSWORD psql -h postgres -U \$DB_USER -d \$DB_NAME -f /dev/stdin" < database/migrations/001_schema.sql
info "Schema applied ✓"

# 8. Run seeds
info "Seeding database with sample data..."
docker compose run --rm backend sh -c "
  PGPASSWORD=\$DB_PASSWORD psql -h postgres -U \$DB_USER -d \$DB_NAME -f /dev/stdin" < database/seeds/002_seed.sql
info "Seed data loaded ✓"

# 9. Start all services
info "Starting all services..."
docker compose up -d

# 10. Health check
sleep 8
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/health || echo "000")
if [ "$STATUS" = "200" ]; then
  info "API health check passed ✓"
else
  warn "API health check returned $STATUS — check logs with: docker compose logs backend"
fi

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}  NyumbaHub is running!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo "  Frontend:  http://localhost:3000"
echo "  API:       http://localhost:4000"
echo "  API Docs:  http://localhost:4000/health"
echo ""
echo "  Demo login credentials (all use: Password123!)"
echo "  ┌─────────────────┬──────────────────────────────────────┐"
echo "  │ Role            │ Email                                │"
echo "  ├─────────────────┼──────────────────────────────────────┤"
echo "  │ Admin           │ admin@nyumbahub.co.ke                │"
echo "  │ Agency Admin    │ sarah@savannarealty.co.ke            │"
echo "  │ Landlord        │ james@mwangiproperties.co.ke         │"
echo "  │ Caretaker       │ david.caretaker@nyumbahub.co.ke      │"
echo "  │ Tenant          │ grace.njeri@gmail.com                │"
echo "  └─────────────────┴──────────────────────────────────────┘"
echo ""
echo "  To stop:   docker compose down"
echo "  Logs:      docker compose logs -f"
echo "  DB shell:  docker compose exec postgres psql -U nyumbahub nyumbahub"
echo ""
