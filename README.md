# IPSSI Student Bot

[![CI](https://github.com/SpacyXyt/IpssiStudentBot/actions/workflows/ci.yml/badge.svg)](https://github.com/SpacyXyt/IpssiStudentBot/actions/workflows/ci.yml)
![Version](https://img.shields.io/github/package-json/v/SpacyXyt/IpssiStudentBot)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![Issues](https://img.shields.io/github/issues/SpacyXyt/IpssiStudentBot)
![Pull Requests](https://img.shields.io/github/issues-pr/SpacyXyt/IpssiStudentBot)
![Contributors](https://img.shields.io/github/contributors/SpacyXyt/IpssiStudentBot)
![Stars](https://img.shields.io/github/stars/SpacyXyt/IpssiStudentBot)

An open-source Discord bot designed to improve the student
experience at IPSSI Unofficial Discord by centralizing
schedules, notifications, student verification and community
tools.

## Features

- [ ] Automatic schedule updates
- [ ] Upcoming course notifications
- [ ] Student verification
- [ ] Automatic nickname management
- [ ] Web dashboard
- [ ] Student resources
- [ ] Assignment and exam reminders

## Tech Stack

### Backend

- Node.js
- TypeScript
- Discord.js
- Express.js
- Prisma
- MariaDB
- Zod
- Pino

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- TanStack Query
- Zustand

## Prerequisites

- Node.js
- pnpm
- MariaDB
- A Discord bot application

## Installation

Clone the repository:

```bash
git clone https://github.com/SpacyXyt/IpssiStudentBot.git
cd IpssiStudentBot
pnpm install
```

## Configuration

Copy `.env.example` to `.env` and configure the following
environment variables:

| Variable      | Description               |
| ------------- | ------------------------- |
| NODE_ENV      | Application environment   |
| LOG_LEVEL     | Application logging level |
| DISCORD_TOKEN | Discord bot token         |
| DATABASE_URL  | MariaDB connection URL    |

Never commit your `.env` file or share your Discord token.

## Database Setup

```bash
pnpm exec prisma7 db push
pnpm exec prisma7 generate
```

## Usage

Start the development environment:

```bash
pnpm dev
```

Start the Discord bot only:

```bash
pnpm dev:bot
```

Start the frontend only:

```bash
pnpm dev:web
```

## Project Structure

```text
IpssiStudentBot/
├── src/
│   ├── commands/
│   ├── config/
│   ├── constants/
│   ├── database/
│   ├── events/
│   ├── handlers/
│   ├── repositories/
│   ├── services/
│   ├── tasks/
│   ├── types/
│   ├── utils/
│   ├── bootstrap.ts
│   ├── client.ts
│   └── index.ts
├── frontend/
├── prisma/
└── package.json
```

## Contributing

Contributions are welcome!

Please read our [Contributing Guidelines](CONTRIBUTING.md)
before submitting an issue or a pull request.

## Disclaimer

This is an independent, student-developed project and is not
officially affiliated with IPSSI.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.
