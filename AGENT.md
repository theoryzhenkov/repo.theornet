# Agent Instructions

## Project

Canonical visual identity for **theor.net** (`@theornet/brand`, Direction D — "Overgrown signal"), plus the brand exploration lab in `lab/`.

- **If you are consuming this brand in another project:** read `BRAND.md`, inspect `docs/references/*.png`, and import from `@theornet/brand`, `tokens/`, `assets/svg/`, or `elyx.json` (`@brand/...`). Do not read `lab/` unless explicitly researching past exploration rounds.
- **If you are maintaining this repo:** edit `tokens/tokens.json` and `brand/*.ts`, then run `just build` so generated CSS, Tailwind, Elyx tokens, and static SVGs stay in sync. External voting data/rounds live outside Git in `../brand-research/`.

## Conventions

- Use `jj` for version control. See `jj log` for history.
- Use `just` for task running. See `just --list` for available commands.
- Template updates use `just template update` (runs `copier update`).
- Secrets are managed with `sops` + `age`. Never commit `.env` or `.age-key`.
- Documentation follows the [SPECial v0.2](https://theoryzhenkov.github.io/SPECial/) standard. See `special.conf.toml` and use the `special` CLI (provided by the flake devShell).

## Bun / TypeScript

- Runtime and package manager: `bun`. Never use `npm`, `yarn`, or `pnpm`.
- Canonical library: `brand/`. Generator: `scripts/build-brand.ts`. Lab tooling: `lab/`. Tests: `tests/`.
- TypeScript strict mode (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`). Avoid `any`.
- Lint + format: Biome (`just lint`, `just fmt`).
- Type-check: TypeScript (`just typecheck`).
- Test: Bun's test runner (`just test`).
- Elyx check: `just elyx-check` (`elyx diagnostics`).
- Run all code checks: `just check`.
