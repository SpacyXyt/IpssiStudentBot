# Contributing to IPSSI Student Bot

Thank you for your interest in contributing to IPSSI Student Bot!

All contributions are welcome, whether you are fixing bugs,
adding features or improving documentation.

## Code of Conduct

All contributors must follow our
[Code of Conduct](CODE_OF_CONDUCT.md).

## Getting Started

1. Fork the repository.
2. Clone your fork.
3. Install the dependencies.
4. Configure your environment.
5. Create a new branch.

```bash
git clone https://github.com/YOUR_USERNAME/IpssiStudentBot.git
cd IpssiStudentBot
pnpm install
```

Follow the README instructions to configure and run the project.

## Branch Strategy

| Branch     | Purpose                     |
| ---------- | --------------------------- |
| Release    | Stable production version   |
| Develop    | Development and integration |
| feature/*  | New features                |
| fix/*      | Bug fixes                   |
| docs/*     | Documentation               |
| refactor/* | Code improvements           |
| hotfix/*   | Critical production fixes   |

Always create your working branch from Develop.

```bash
git remote add upstream https://github.com/SpacyXyt/IpssiStudentBot.git
git fetch upstream
git switch -c feature/my-feature upstream/Develop
```

## Commit Convention

This project follows the Conventional Commits specification.

| Prefix   | Description              |
| -------- | ------------------------ |
| feat     | New feature              |
| fix      | Bug fix                  |
| docs     | Documentation            |
| refactor | Code refactoring         |
| test     | Tests                    |
| style    | Code formatting          |
| chore    | Maintenance              |
| perf     | Performance improvements |
| ci       | Continuous integration   |
| build    | Build system             |

Examples:

```text
feat(schedule): add course notifications
fix(auth): resolve verification issue
docs: update installation guide
refactor(settings): improve caching
test(calendar): add ICS parsing tests
```

## Coding Standards

- Use TypeScript.
- Avoid using the `any` type.
- Use explicit and meaningful names.
- Keep functions focused on a single responsibility.
- Follow the existing project architecture.
- Avoid unnecessary dependencies.
- Handle errors properly.
- Use the existing logger instead of console.log.
- Keep database queries inside repositories.
- Keep business logic inside services.
- Validate external inputs.
- Write tests for important business logic.

## Architecture

Respect the responsibilities of each directory:

- commands: Discord commands.
- events: Discord events.
- tasks: Scheduled operations.
- services: Business logic.
- repositories: Database access.
- database: Database configuration.
- config: Application configuration.
- types: TypeScript definitions.
- utils: Reusable utility functions.
- frontend: Web application.

Do not access the database directly from commands,
scheduled tasks or frontend components.

## Reporting Bugs

Before opening an issue:

- Check whether the bug has already been reported.
- Provide a clear description.
- Include steps to reproduce the issue.
- Describe the expected behavior.
- Include relevant logs or screenshots.

Never include credentials or personal student information.

## Suggesting Features

Feature requests should include:

- A clear description.
- The problem being solved.
- The expected behavior.
- Potential implementation ideas, if applicable.

Discuss major architectural changes before implementing them.

## Pull Requests

Before submitting a pull request:

- [ ] The code follows the project architecture.
- [ ] The changes have been tested locally.
- [ ] Relevant tests have been added.
- [ ] Documentation has been updated if necessary.
- [ ] No credentials or personal data are included.
- [ ] Commit messages follow the project convention.
- [ ] The pull request targets Develop.

Link related issues in the pull request description.

## Security

Never commit:

- Discord tokens.
- Database credentials.
- Environment files containing secrets.
- Private API keys.
- Personal student information.
- Private calendar URLs.

Report security vulnerabilities privately.

## Code Review

All contributions are subject to review before being merged.

Maintainers may request changes to ensure code quality,
security and consistency.

## Community

Be respectful, constructive and professional.

Help other contributors and welcome new developers.

Thank you for contributing!
