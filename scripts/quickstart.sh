#!/bin/bash
# NyumbaHub — Mac Quick Start (macOS 11+, no Redis required)
set -e
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[✓]${NC} $1"; }
warn()  { echo -e "${YELLOW}[!]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; exit 1; }

echo ""
echo "  NyumbaHub — Mac Setup"
echo "  ====================="
echo ""

# Must be in project root
[ -f "backend/package.json" ] || error "Run this from inside the nyumbahub/ folder:\n  cd ~/Downloads/nyumbahub && bash scripts/quickstart.sh"

# Node check
node --version >/dev/null 2>&1 || error "Node.js not installed. Download from https://nodejs.org (v18+)"
NODE_VER=$(node --version | cut -dv -f2 | cut -d. -f1)
[ "$NODE_VER" -ge 18 ] || error "Node.js v18+ required. Download from https://nodejs.org"
info "Node.js $(node --version)"

# PostgreSQL check
pg_isready -q 2>/dev/null || {
  warn "PostgreSQL not running. Starting..."
  brew services start postgresql@14 2>/dev/null || \
  brew services start postgresql@15 2>/dev/null || \
  brew services start postgresql 2>/dev/null || \
  pg_ctl start 2>/dev/null || \
  error "Could not start PostgreSQL.\nInstall it with: brew install postgresql@14 && brew services start postgresql@14"
  sleep 2
}
info "PostgreSQL running"

# Create uploads and logs dirs
mkdir -p logs backend/uploads/photos backend/uploads/documents backend/uploads/avatars
info "Directories ready"

# Install backend deps
echo ""; echo "  Installing backend dependencies (takes ~60s first time)..."
cd backend
npm install --silent
info "Backend dependencies installed"

# Set up .env if missing
[ -f .env ] || cp ../.env.example .env
# Patch DATABASE_URL to use local postgres (no password needed on Mac dev)
DB_URL="postgresql://${USER}@localhost:5432/nyumbahub"
# macOS sed requires '' for in-place
sed -i '' "s|DATABASE_URL=.*|DATABASE_URL=${DB_URL}|" .env 2>/dev/null || sed -i "s|DATABASE_URL=.*|DATABASE_URL=${DB_URL}|" .env
info ".env configured"

# Create DB
psql -U "$USER" postgres -c "CREATE DATABASE nyumbahub;" 2>/dev/null && info "Database created" || info "Database already exists"

# Run migrations
psql -U "$USER" nyumbahub -f ../database/migrations/001_schema.sql >/dev/null 2>&1 && info "Schema applied" || info "Schema already applied"

# Run seeds
psql -U "$USER" nyumbahub -f ../database/seeds/002_seed.sql >/dev/null 2>&1 && info "Sample data loaded" || info "Sample data already loaded"

cd ..

# Install frontend deps
echo ""; echo "  Installing frontend dependencies (takes ~60s first time)..."
cd frontend
npm install --silent
echo "REACT_APP_API_URL=http://localhost:4000/api" > .env.local
info "Frontend dependencies installed"
cd ..

# Start backend
echo ""; echo "  Starting backend..."
cd backend
node src/index.js > ../logs/backend.log 2>&1 &
echo $! > ../logs/backend.pid
cd ..
sleep 3
curl -s http://localhost:4000/health | grep -q "ok" && info "Backend running on port 4000" || warn "Backend starting... check logs/backend.log"

# Summary
echo ""
echo "  ================================================"
echo "  NyumbaHub is ready!"
echo "  ================================================"
echo ""
echo "  API:      http://localhost:4000"
echo "  App:      http://localhost:3000 (starting now...)"
echo ""
echo "  Login credentials (password: Password123!)"
echo "  Landlord:  james@mwangiproperties.co.ke"
echo "  Agency:    sarah@savannarealty.co.ke"
echo "  Tenant:    grace.njeri@gmail.com"
echo "  Caretaker: david.caretaker@nyumbahub.co.ke"
echo ""
echo "  Backend logs: tail -f logs/backend.log"
echo "  Stop backend: kill \$(cat logs/backend.pid)"
echo ""
(sleep 4 && open http://localhost:3000) &
cd frontend && npm start
