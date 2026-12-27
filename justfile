default:
    @just --list

# Create .env and approve .envrc, after cloning
setup:
    [ -f .env ] || cp .env.example .env
    direnv allow .
    direnv exec . bun install

# Install/sync dependencies into node_modules
sync:
    bun install

# Regenerate tokens (CSS, Tailwind, Elyx) and static mark/seal/script SVGs
build:
    bun run brand/scripts/build-brand.ts

# Validate Elyx design system
elyx-check:
    elyx diagnostics

# Validate Playbook bundle
playbook-check:
    playbook validate playbook

# Serve the voting dashboard & sketch lab (PORT, default 4477)
serve:
    bun run brand/lab/src/server.ts

# Capture screenshots, palette and fonts for a round: just capture round-01 [refId...] [--force]
capture *args:
    bun run brand/lab/src/capture.ts {{args}}

# Print a plain-text summary of a round's votes
report round:
    bun run brand/lab/src/report.ts {{round}}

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
