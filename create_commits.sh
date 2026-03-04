#!/bin/bash
set -e

# array of commit messages and files to add for each
# 1. Project init
git add package.json tsconfig.json .gitignore
GIT_AUTHOR_DATE="2026-03-03T20:10:00+0530" GIT_COMMITTER_DATE="2026-03-03T20:10:00+0530" git commit -m "init volt"

# 2. Add abstract base command, registry
git add src/core/CommandRegistry.ts src/commands/BaseCommand.ts
GIT_AUTHOR_DATE="2026-03-03T20:35:00+0530" GIT_COMMITTER_DATE="2026-03-03T20:35:00+0530" git commit -m "base setup"

# 3. Add Logger utility
git add src/utils/Logger.ts
GIT_AUTHOR_DATE="2026-03-03T21:05:00+0530" GIT_COMMITTER_DATE="2026-03-03T21:05:00+0530" git commit -m "add logger"

# 4. Add core CLI class
git add src/core/CLI.ts
GIT_AUTHOR_DATE="2026-03-03T21:40:00+0530" GIT_COMMITTER_DATE="2026-03-03T21:40:00+0530" git commit -m "cli core"

# 5. Root entrypoint
git add src/index.ts
GIT_AUTHOR_DATE="2026-03-03T22:15:00+0530" GIT_COMMITTER_DATE="2026-03-03T22:15:00+0530" git commit -m "entry file"

# 6. basic test command - greet
git add src/commands/GreetCommand.ts
GIT_AUTHOR_DATE="2026-03-03T22:45:00+0530" GIT_COMMITTER_DATE="2026-03-03T22:45:00+0530" git commit -m "greet command"

# 7. Validator util
git add src/utils/Validator.ts
GIT_AUTHOR_DATE="2026-03-03T23:25:00+0530" GIT_COMMITTER_DATE="2026-03-03T23:25:00+0530" git commit -m "add validator"

# 8. fileinfo command
git add src/commands/FileInfoCommand.ts
GIT_AUTHOR_DATE="2026-03-03T23:55:00+0530" GIT_COMMITTER_DATE="2026-03-03T23:55:00+0530" git commit -m "fileinfo added"

# 9. ApiClient logic singleton
git add src/utils/ApiClient.ts
GIT_AUTHOR_DATE="2026-03-04T00:30:00+0530" GIT_COMMITTER_DATE="2026-03-04T00:30:00+0530" git commit -m "api client"

# 10. Calculator math logic
git add src/commands/CalcCommand.ts
GIT_AUTHOR_DATE="2026-03-04T01:10:00+0530" GIT_COMMITTER_DATE="2026-03-04T01:10:00+0530" git commit -m "calculator"

# 11. crypto hash func
git add src/commands/HashCommand.ts
GIT_AUTHOR_DATE="2026-03-04T01:50:00+0530" GIT_COMMITTER_DATE="2026-03-04T01:50:00+0530" git commit -m "crypto hash"

# 12. encoder string processing
git add src/commands/EncodeCommand.ts
GIT_AUTHOR_DATE="2026-03-04T02:30:00+0530" GIT_COMMITTER_DATE="2026-03-04T02:30:00+0530" git commit -m "text encode"

# 13. github wrapper
git add src/commands/GitHubCommand.ts
GIT_AUTHOR_DATE="2026-03-04T03:15:00+0530" GIT_COMMITTER_DATE="2026-03-04T03:15:00+0530" git commit -m "github api"

# 14. weather wrapper
git add src/commands/WeatherCommand.ts
GIT_AUTHOR_DATE="2026-03-04T04:00:00+0530" GIT_COMMITTER_DATE="2026-03-04T04:00:00+0530" git commit -m "weather api"

# 15. quote and jokes
git add src/commands/QuoteCommand.ts src/commands/JokeCommand.ts
GIT_AUTHOR_DATE="2026-03-04T04:45:00+0530" GIT_COMMITTER_DATE="2026-03-04T04:45:00+0530" git commit -m "joke & quote"

# 16. time display
git add src/commands/TimeCommand.ts
GIT_AUTHOR_DATE="2026-03-04T05:30:00+0530" GIT_COMMITTER_DATE="2026-03-04T05:30:00+0530" git commit -m "time command"

# 17. countdown calculator
git add src/commands/CountdownCommand.ts
GIT_AUTHOR_DATE="2026-03-04T06:15:00+0530" GIT_COMMITTER_DATE="2026-03-04T06:15:00+0530" git commit -m "countdown added"

# 18. update readme
git add README.md
GIT_AUTHOR_DATE="2026-03-04T07:15:00+0530" GIT_COMMITTER_DATE="2026-03-04T07:15:00+0530" git commit -m "readme docs"

# 19. final touchups
git add .
GIT_AUTHOR_DATE="2026-03-04T08:15:00+0530" GIT_COMMITTER_DATE="2026-03-04T08:15:00+0530" git commit -m "cleanup"

echo "Done generating commits"
