#!/bin/bash
# Reset and re-seed the database (development only)
set -e
echo "Dropping and recreating database..."
docker compose exec postgres psql -U nyumbahub -c "DROP DATABASE IF EXISTS nyumbahub;"
docker compose exec postgres psql -U nyumbahub -c "CREATE DATABASE nyumbahub;"
echo "Running migrations..."
docker compose exec postgres psql -U nyumbahub nyumbahub < database/migrations/001_schema.sql
echo "Running seeds..."
docker compose exec postgres psql -U nyumbahub nyumbahub < database/seeds/002_seed.sql
echo "Done. Database reset complete."
