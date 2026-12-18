# Agent Instructions

## Project

Umbrella repository for **theor.net** (`@theornet/brand`), with the canonical visual identity (**Direction D — Overgrown signal**) and exploration lab consolidated under `brand/`, root `elyx.json` exports, and Playbook docs under `playbook/`.

- **If you are consuming this brand in another project:** read `brand/BRAND.md`, inspect `brand/references/*.png`, and import from `@theornet/brand`, `brand/tokens/`, `brand/assets/svg/`, or `elyx.json` (`@brand/...`). Do not read `brand/lab/` unless explicitly researching past exploration rounds.
- **If you are maintaining this repo:** edit `brand/tokens/tokens.json` and `brand/src/*.ts`, then run `just build` so generated CSS, Tailwind, Elyx tokens, and static SVGs stay in sync. External voting data/rounds live outside Git in `../brand-research/`.
- **If you edit `playbook/docs/`:** keep SPECial v0.2 `@seen` hashes current (`special review`) and verify with `special check` and `playbook validate playbook`.

## Conventions

- Use `jj` for version control. See `jj log` for history.
- Use `just` for task running. See `just --list` for available commands.
- Template updates use `just template update` (runs `copier update`).
- Secrets are managed with `sops` + `age`. Never commit `.env` or `.age-key`.
- Documentation follows the [SPECial v0.2](https://theoryzhenkov.github.io/SPECial/) standard. See `special.conf.toml` and use the `special` CLI (provided by the flake devShell).

## Bun / TypeScript

- Runtime and package manager: `bun`. Never use `npm`, `yarn`, or `pnpm`.
- Canonical library: `brand/src/`. Generator: `brand/scripts/build-brand.ts`. Lab tooling: `brand/lab/`. Tests: `tests/`.
- TypeScript strict mode (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`). Avoid `any`.
- Lint + format: Biome (`just lint`, `just fmt`).
- Type-check: TypeScript (`just typecheck`).
- Test: Bun's test runner (`just test`).
- Elyx check: `just elyx-check` (`elyx diagnostics`).
- Playbook check: `just playbook-check` (`playbook validate playbook`).
- Run all code checks: `just check`.
