#!/usr/bin/env sh
set -e

echo "Building HireBridge for production..."

cd "$(dirname "$0")/../server"
npm ci
npm run build

cd ..
npm ci
npm run build

echo "Build complete."
echo "Start API: cd server && NODE_ENV=production node dist/index.js"
echo "Serve frontend: npx serve dist -l 5173"
