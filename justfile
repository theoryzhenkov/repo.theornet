mod template

default:
    @just --list

# Project setup (run inside the flake devShell). `copier copy` has already wired direnv.
setup:
    ./setup.sh

# Install/sync dependencies into node_modules
sync:
    bun install

# Regenerate tokens (CSS, Tailwind, Elyx) and static mark/seal/script SVGs
build:
    bun run scripts/build-brand.ts

# Validate Elyx design system
elyx-check:
    elyx diagnostics

# Serve the voting dashboard & sketch lab (PORT, default 4477)
serve:
    bun run lab/src/server.ts

# Capture screenshots, palette and fonts for a round: just capture round-01 [refId...] [--force]
capture *args:
    bun run lab/src/capture.ts {{args}}

# Print a plain-text summary of a round's votes
report round:
    bun run lab/src/report.ts {{round}}

# Run Bun tests
test *args:
    bun test {{args}}

# Lint and check formatting with Biome
lint *args:
    bun run lint {{args}}

# Format with Biome
fmt:
    bun run fmt

# Type-check with TypeScript
typecheck:
    bun run typecheck

# Lint + typecheck + test (CI-equivalent)
check: lint typecheck test
