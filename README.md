# Flowing Mind

*Let your thoughts flow.*

Flowing Mind is an open-source, local-first workspace for visual thinking, mind mapping, knowledge organization, and task management.

Its purpose is to help people capture, structure, connect, and evolve their ideas through a simple, intuitive, and distraction-free experience.

## Vision

Powerful by design. Simple by experience.

Flowing Mind aims to make visual thinking a natural part of everyday work, without unnecessary complexity or technological barriers.

## Core Principles

- **Simplicity by default.** Complexity should be optional, not imposed.
- **Local-first by design.** Your data belongs to you.
- **Interoperability without lock-in.** Knowledge should remain portable and accessible.
- **Privacy by design.** No mandatory accounts, telemetry, or cloud dependencies.
- **Human and agent friendly.** Structured knowledge should be accessible to both people and AI agents.
- **Progressive enhancement.** Advanced capabilities should enrich the experience without compromising simplicity.

## Project Status

**0.1.0-SNAPSHOT** is the first development snapshot. The application runs entirely in the browser.

## Run locally

Use Node.js 24 LTS or 26 and pnpm 11.25.0. In the repository root, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. Choose another available port with `pnpm dev --port 5180`. No backend, account, environment file or domain configuration is required.

## Verify and serve the production build

```sh
pnpm gate
pnpm preview --host 127.0.0.1 --port 4179
```

The gate checks types, lint, unused code, tests, production build and initial download size. Optional real-file import tests read `MMAP_FILE` and `SMMX_FILE` when supplied.

Deploy the **contents of `dist/`** to the root of an HTTPS static host such as [mind.laborando.net](https://mind.laborando.net/). Serve the manifest, JavaScript and service worker with their correct MIME types. Revalidate `index.html` and `sw.js` on each visit. The build includes the software notices and `third-party-licenses.txt`.

Offline use requires a first online visit to the production build on HTTPS or localhost. The development server disables the service worker. Open the app over HTTP(S), not by double-clicking the HTML file.

Maps are stored per browser profile and origin. Changing the host, scheme or port opens a separate library. Export a library backup before switching origins, then import it at the destination.

## Origins

Flowing Mind was originally derived from [MindMap Studio](https://github.com/dannbleeker/mindmap-studio), created by Dann Bleeker Pedersen.

It is independently developed and maintained by LaborandoNet, with its own identity, design principles, roadmap, and development strategy.

We acknowledge the work of the original author and contributors.

## License

Flowing Mind is released under the [Apache License 2.0](LICENSE).

Applicable third-party licenses, copyright notices, and attributions are preserved.

## Maintainers

[LaborandoNet](https://github.com/LaborandoNet)
