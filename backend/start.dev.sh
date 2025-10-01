#!/bin/bash
set -euo pipefail

if [ ! -d node_modules ]; then
  npm install
fi

npm run prisma:generate
npm run prisma:migrate
npm run dev
