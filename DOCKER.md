# Docker Guide

Docker packages software in containers.

Containers include an app and its dependencies.
They run consistently across development machines.

## Docker in this project

This project uses Docker Compose for PostgreSQL.

The database runs from `compose.yaml`.
It uses the `postgres` image.
Data persists in the `pgdata` volume.

Start the database:

```sh
npm run db:start
```

Open another terminal.
Set `DATABASE_URL` from `.env.example`.

Run the schema and seed commands:

```sh
npm run db:push
npm run db:seed
```

Stop the database with `Ctrl+C`.
It also may be stopped with `docker compose down`.

## Installation

Use the latest stable Docker Desktop release.
Docker Desktop 4.101.0 is the latest release listed by Docker as of 2026-11-30.
It includes Docker Engine 29.10.1 and Docker Compose 5.8.1.

- [Install Docker Desktop on macOS](https://docs.docker.com/desktop/setup/install/mac-install/)
- [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- [Install Docker Desktop on Linux](https://docs.docker.com/desktop/setup/install/linux/)
- [Install Docker Engine on Linux](https://docs.docker.com/engine/install/)

Docker Desktop starts Docker in the background.

Verify the installation:

```sh
docker --version
docker compose version
docker run --rm hello-world
```

## Claude skills

Claude can use skills to standardize Docker workflows.

- Read the [Claude Code skills guide](https://code.claude.com/docs/en/skills).
- Try the community [Compose startup readiness audit skill](https://github.com/Kanompung1988/compose-startup-readiness-audit).
- Review the skill before use.
- Keep project secrets out of skill prompts.
