#!/bin/sh

pnpm run prisma:migrate

pnpm run prisma:generate

pnpm run start
