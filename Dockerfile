# syntax=docker/dockerfile:1

# Base images are pinned to a digest (immutable). The tag is kept for readability,
# and so Dependabot can find and update them.

# ---------- Build ----------
FROM node:26-bookworm-slim@sha256:0042e17d232a87a2cd485be1da7900fca4d10a4ad11b29e9285da1d2e54798c9 AS build
WORKDIR /app

COPY package.json package-lock.json ./
# --ignore-scripts: no husky hooks and no arbitrary postinstall scripts from dependencies
# --no-audit/--no-fund: no network calls and noise that do not belong in a build
RUN npm ci --ignore-scripts --no-audit --no-fund

COPY . .
RUN npm run build

# ---------- Runtime ----------
# Chainguard's nginx image: only nginx and its libraries, no shell and no
# package manager. It is rebuilt daily with security fixes, and Dependabot bumps
# the digest. Without a shell there is no HEALTHCHECK in the image; /healthz is checked from outside.
FROM cgr.dev/chainguard/nginx:latest@sha256:4d55e189f7a719394e102b83d5037f95461d13b90eddb46a7a9e16653d10b4dc AS runtime
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
# The image already runs as uid 65532 (nonroot), but it is written explicitly, so it is
# clear in review and does not depend on the base image's default
USER 65532
EXPOSE 8080