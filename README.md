# VOLT — Versatile Operations & Lookup Terminal

> A versatile TypeScript CLI toolkit combining developer utilities, data transformations, and live API integrations into a single terminal interface.

```
  ┌─────────────────────────────────────────────┐
  │                                             │
  │  ██╗   ██╗ ██████╗ ██╗  ████████╗          │
  │  ██║   ██║██╔═══██╗██║  ╚══██╔══╝          │
  │  ██║   ██║██║   ██║██║     ██║             │
  │  ╚██╗ ██╔╝██║   ██║██║     ██║             │
  │   ╚████╔╝ ╚██████╔╝███████╗██║             │
  │    ╚═══╝   ╚═════╝ ╚══════╝╚═╝             │
  │                                             │
  │  Versatile Operations & Lookup Terminal     │
  │                    v1.0.0                   │
  └─────────────────────────────────────────────┘
```

---

## Features

- **11 fully functional commands** across multiple categories
- **4 live API integrations** (GitHub, Weather, Quotable, JokeAPI)
- **Full OOP architecture** — abstract base class, registry pattern, singleton ApiClient
- **Coloured terminal output** via Chalk
- **Validation layer** for all inputs
- **Flags & options** on every command
- **Version command** and auto-generated help
- Written in **100% TypeScript** with strict mode

---

## Tech Stack

| Tool           | Purpose                         |
| -------------- | ------------------------------- |
| TypeScript     | Typed language                  |
| Commander.js   | CLI argument parsing            |
| Chalk          | Coloured terminal output        |
| Axios          | HTTP requests to APIs           |
| MathJS         | Safe math expression evaluation |
| Node.js crypto | Built-in hash functions         |

---

## Setup Instructions

### Prerequisites

- Node.js v18+
- npm v8+

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/volt-cli.git
cd volt-cli

# 2. Install dependencies
npm install

# 3a. Run directly with ts-node (development)
npm run dev -- greet Alice

# 3b. Build & run compiled version (production)
npm run build
node dist/index.js greet Alice

# 3c. Install globally (optional)
npm install -g .
volt greet Alice
```

---

## Available Commands

| Command                  | Description                                        |
| ------------------------ | -------------------------------------------------- |
| `volt greet <name>`      | Personalized greeting with language & mode options |
| `volt fileinfo <file>`   | File details — size, type, dates, checksum         |
| `volt github <username>` | GitHub profile info via GitHub API                 |
| `volt weather <city>`    | Live weather data via wttr.in API                  |
| `volt quote`             | Random inspirational quote via Quotable API        |
| `volt joke`              | Random joke via JokeAPI                            |
| `volt calc <expr>`       | Math calculator with full mathjs support           |
| `volt hash <text>`       | Cryptographic hashing (md5/sha1/sha256/sha512)     |
| `volt encode <text>`     | Base64/URL/Hex encode & decode                     |
| `volt time [timezone]`   | Current time in any timezone + world clocks        |
| `volt countdown <date>`  | Countdown to any future date                       |
| `volt commands`          | List all available commands                        |

---

## Example Usage

### `greet` — Greet someone

```bash
volt greet Alice
volt greet Bob --shout
volt greet Carlos --formal
volt greet Yuki --language jp
```

### `fileinfo` — Inspect a file

```bash
volt fileinfo README.md
volt fileinfo package.json --hash
volt fileinfo src/index.ts --lines --words
```

### `github` — GitHub API (API #1)

```bash
volt github torvalds
volt github sindresorhus --repos
volt github gaearon
```

> Uses: **https://api.github.com/users/:username**

### `weather` — Live weather (API #2)

```bash
volt weather London
volt weather "New York" --unit f
volt weather Tokyo
volt weather Mumbai
```

> Uses: **https://wttr.in/:city?format=j1** (no API key needed)

### `quote` — Random quote (API #3)

```bash
volt quote
volt quote --tag technology
volt quote --tag wisdom
```

> Uses: **https://api.quotable.io/quotes/random**

### `joke` — Random joke (API #4)

```bash
volt joke
volt joke --category Programming
volt joke --category Pun
```

> Uses: **https://v2.jokeapi.dev/joke/:category**

### `calc` — Math calculator

```bash
volt calc "2 + 2"
volt calc "sqrt(144) * pi"
volt calc "sin(45 deg)"
volt calc "(3^4 + 100) / 7" --precision 6
```

### `hash` — Cryptographic hash

```bash
volt hash "hello world"
volt hash "password123" --algo sha512
volt hash "data" --all
volt hash "check me" --compare 5d41402abc4b2a76b9719d911017c592
```

### `encode` — Encode / Decode

```bash
volt encode "Hello, World!"
volt encode "SGVsbG8sIFdvcmxkIQ==" --decode
volt encode "https://example.com?foo=bar" --url
volt encode "secret" --hex
```

### `time` — Time & date

```bash
volt time
volt time ist
volt time Tokyo
volt time America/New_York
volt time --utc
```

### `countdown` — Countdown timer

```bash
volt countdown 2026-01-01
volt countdown 2025-12-25 --label "Christmas"
volt countdown 2026-03-04 --label "Submission Deadline"
```

---

## Architecture

```
volt-cli/
├── src/
│   ├── index.ts                    # Entry point
│   ├── core/
│   │   ├── CLI.ts                  # Main CLI orchestrator class
│   │   └── CommandRegistry.ts      # Command registry (Map-based)
│   ├── commands/
│   │   ├── BaseCommand.ts          # Abstract base class
│   │   ├── GreetCommand.ts
│   │   ├── FileInfoCommand.ts
│   │   ├── GitHubCommand.ts        # API #1
│   │   ├── WeatherCommand.ts       # API #2
│   │   ├── QuoteCommand.ts         # API #3
│   │   ├── JokeCommand.ts          # API #4
│   │   ├── CalcCommand.ts
│   │   ├── HashCommand.ts
│   │   ├── EncodeCommand.ts
│   │   ├── TimeCommand.ts
│   │   └── CountdownCommand.ts
│   └── utils/
│       ├── Logger.ts               # Colored output utility
│       ├── Validator.ts            # Input validation layer
│       └── ApiClient.ts            # Singleton HTTP client
├── package.json
├── tsconfig.json
└── README.md
```

### OOP Concepts Used

| Concept           | Where Used                                                  |
| ----------------- | ----------------------------------------------------------- |
| Abstract class    | `BaseCommand` — defines the command contract                |
| Inheritance       | All 11 command classes extend `BaseCommand`                 |
| Singleton pattern | `ApiClient.getInstance()`                                   |
| Registry pattern  | `CommandRegistry` using `Map<string, BaseCommand>`          |
| Encapsulation     | Private methods in each command class                       |
| Interfaces        | `CommandMeta`, `GitHubUser`, `WeatherData`, `Quote`, `Joke` |
| Polymorphism      | Each command overrides `register()` and `meta` differently  |

---

## API Integrations

| API             | Endpoint                         | Key Required      |
| --------------- | -------------------------------- | ----------------- |
| GitHub REST API | `api.github.com/users/:username` | No (rate limited) |
| wttr.in Weather | `wttr.in/:city?format=j1`        | No                |
| Quotable        | `api.quotable.io/quotes/random`  | No                |
| JokeAPI         | `v2.jokeapi.dev/joke/:category`  | No                |

> All APIs used are **free and require no API key**, making setup frictionless.

---

## Bonus Features ✅

- [x] Colored CLI output (Chalk)
- [x] Flags and options on every command
- [x] Help descriptions (`--help` on any command)
- [x] Version command (`volt --version`)
- [x] Input validation layer (`Validator` class)
- [x] Error handling with user-friendly messages
- [x] Multiple encoding formats (Base64, URL, Hex)
- [x] World clock display in `time` command
- [x] Top repos display in `github --repos`
- [x] Visual temperature bar in `weather`
- [x] Animated countdown breakdown

---

## License

MIT License
