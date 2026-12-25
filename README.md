# IPSSI Student Bot

[![CI](https://github.com/SpacyXyt/IpssiStudentBot/actions/workflows/ci.yml/badge.svg)](https://github.com/SpacyXyt/IpssiStudentBot/actions/workflows/ci.yml)
![Version](https://img.shields.io/github/package-json/v/SpacyXyt/IpssiStudentBot)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Issues](https://img.shields.io/github/issues/SpacyXyt/IpssiStudentBot)
![Pull Requests](https://img.shields.io/github/issues-pr/SpacyXyt/IpssiStudentBot)

An open-source Discord bot designed to improve the student experience on the unofficial IPSSI Discord server.

> **v0.1.0 is a foundation release.** It provides the bot, web server, database and project tooling. It does not ship any user-facing Discord command yet.

## Features in v0.1.0

### Discord bot

- Connects to Discord with discord.js (`Guilds` intent) and logs the connected account
- Graceful shutdown on `SIGINT` (closes the Discord client and Prisma)

### Configuration and persistence

- Environment variables validated at startup with Zod
- Settings stored in MariaDB through Prisma, with in-memory cache, default values and type checking

| Setting              | Default |
| -------------------- | ------- |
| `schedule.channelId` | `""`    |
| `schedule.messageId` | `""`    |
| `schedule.enabled`   | `true`  |
| `schedule.interval`  | `60000` |
| `bot.maintenance`    | `false` |
| `calendar.url`       | `""`    |

### Web server

- Express server on port `3000`
- `GET /api/status`, returning `{ "online": true, "uptime": <seconds> }`
- Serves the built frontend in production, with SPA fallback

### Frontend

- React + Vite application with a minimal navigation bar and search field (not functional yet)
- Vite dev server on port `5173`, proxying `/api` to port `3000`

### Logging

- Structured logs with Pino, configurable level, readable output in development

### Developer experience

- TypeScript strict mode, ESLint, Prettier, EditorConfig
- Vitest and coverage configuration (no unit tests yet)
- Husky and commitlint configuration (the `commit-msg` hook is empty in this release)

### Repository automation

- CI: lint, format check, type check, tests and frontend build
- Automatic GitHub release from the `package.json` version
- Branch policy: only `Develop` can be merged into `Release`
- Automatic pull request labeling and Dependabot updates
- Issue and pull request templates, code owners, security policy, code of conduct

## Groundwork (present but not active)

These pieces exist in the code but are not wired into the running application:

- Slash command type, registry and handler (no command registered, no interaction listener)
- Schedule message update task (never scheduled, writes a placeholder text)
- `GET /api/settings` route (router not mounted on the Express app)

## Roadmap

- [ ] Automatic schedule updates
- [ ] Upcoming course notifications
- [ ] Student verification
- [ ] Automatic nickname management
- [ ] Web dashboard
- [ ] Student resources
- [ ] Assignment and exam reminders

## Tech Stack

- **Backend:** Node.js, TypeScript, discord.js, Express, Prisma, MariaDB, Zod, Pino
- **Frontend:** React, TypeScript, Vite

## Prerequisites

- Node.js 24 (version used by CI)
- pnpm 12 (CI uses 12.29.0)
- A MariaDB server and an empty database
- A [Discord application](https://discord.com/developers/applications/) with a bot token, invited to your server

## Installation

```bash
git clone https://github.com/SpacyXyt/IpssiStudentBot.git
cd IpssiStudentBot
pnpm install
```

## Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable        | Description                                                         |
| --------------- | ------------------------------------------------------------------- |
| `NODE_ENV`      | `development`, `production` or `test`                               |
| `LOG_LEVEL`     | `trace`, `debug`, `info`, `warn`, `error`, `fatal` or `silent`      |
| `DISCORD_TOKEN` | Discord bot token                                                   |
| `DATABASE_URL`  | `mysql://user:password@host:port/database` (`mysql://` is required) |

Never commit your `.env` file or share your Discord token.

## Database Setup

```bash
pnpm exec prisma7 db push
pnpm exec prisma7 generate
```

## Usage

Development (bot and frontend):

```bash
pnpm dev
```

Production:

```bash
pnpm build:web
pnpm start
```

> The web server has no authentication and is not restricted to localhost. Keep port `3000` behind a firewall.

## Scripts

| Command              | Description                             |
| -------------------- | --------------------------------------- |
| `pnpm dev`           | Start the bot and the frontend          |
| `pnpm dev:bot`       | Start the bot and web server            |
| `pnpm dev:web`       | Start the frontend                      |
| `pnpm build:web`     | Build the frontend                      |
| `pnpm start`         | Start in production mode                |
| `pnpm lint`          | Lint backend and frontend               |
| `pnpm lint:fix`      | Fix lint issues                         |
| `pnpm format`        | Format the code                         |
| `pnpm format:check`  | Check formatting                        |
| `pnpm typecheck`     | Type check backend and frontend         |
| `pnpm test`          | Run tests                               |
| `pnpm test:watch`    | Run tests in watch mode                 |
| `pnpm test:ui`       | Open the Vitest UI                      |
| `pnpm test:coverage` | Run tests with coverage                 |
| `pnpm check`         | Run lint, format check, types and tests |

## Project Structure

```text
IpssiStudentBot/
├── .github/           # Workflows and templates
├── frontend/          # React application
├── prisma/            # Database schema
├── src/
│   ├── commands/      # Command registry
│   ├── config/        # Environment and settings
│   ├── constants/     # Sample calendar file
│   ├── database/      # Prisma client
│   ├── events/        # Discord events
│   ├── handlers/      # Command handler
│   ├── repositories/  # Database access
│   ├── services/      # Business logic (placeholder)
│   ├── tasks/         # Scheduled tasks
│   ├── types/
│   ├── utils/         # Logger and shutdown
│   ├── web/           # Express server and API
│   ├── bootstrap.ts
│   ├── client.ts
│   └── index.ts
└── tests/             # Test setup
```

## Contributing

Contributions are welcome. Read the [Contributing Guidelines](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md), then open your pull request against `Develop`.

## Security

Report vulnerabilities privately, as described in the [Security Policy](SECURITY.md).

## Disclaimer

This is an independent, student-developed project and is not officially affiliated with IPSSI.

## License

MIT. See [LICENSE](LICENSE).
