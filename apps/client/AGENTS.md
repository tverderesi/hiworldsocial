# Client Instructions

## Scope

This file applies only to `apps/client`. See the root `AGENTS.md` for workspace-level commands and dependency policy.

## Commands

- `pnpm --filter @hiworld/client dev` starts Vite on `0.0.0.0` port `3000`.
- `pnpm --filter @hiworld/client build` runs `tsc -p tsconfig.json` and `vite build`.
- `pnpm --filter @hiworld/client test` runs Vitest.
- `pnpm --filter @hiworld/client lint` runs ESLint over `src`.
- `pnpm --filter @hiworld/client typecheck` runs `tsc --noEmit`.
- `pnpm --filter @hiworld/client preview` serves the production build with Vite preview.

## App Conventions

- This is a React 19 app built with Vite and `@vitejs/plugin-react`.
- The React entrypoint is `src/index.tsx`; routing lives in `src/App.tsx` with `react-router-dom`.
- Apollo Client is configured in `src/ApolloProvider.tsx`; GraphQL documents, parsers, and read/write state live next to their feature under `src/features/`.
- Authentication UI state is owned by `src/features/session` and exposed through the shared `src/context/auth.tsx` adapter and route gating through `src/util/AuthRoute.tsx`.
- Interactive controls use UI SDK under `src/components/ui`; read `node_modules/@ui-sdk/react/docs/llms.txt` and the matching component docs before changing them. Keep SDK markup unstyled and preserve the existing visual theme in `src/App.css` and the legacy Semantic UI CSS stylesheet. Do not add Semantic UI React components or expose an agent bridge for authenticated actions without an explicit permission design.
- Semantic UI compatibility components live in `src/components/ui/semantic-layout`. Keep the Semantic grid, layouts, and theme styles in the app. Use the pinned Tessellate tarball in `vendor/` for reusable component contracts.
- Tests use Vitest with `jsdom`, `src/setupTests.ts`, and React Testing Library helpers under `src/test`.

## Environment

- Vite exposes only configured prefixes: `VITE_` and `REACT_APP_`.
- `VITE_GRAPHQL_ENDPOINT` is documented in `.env.example` and read by the Apollo provider.
- Dev-server HMR can be adjusted with `VITE_HMR_HOST` and `VITE_HMR_CLIENT_PORT`.

## Deployment

- The client builds to Vite's `dist` output and is the workspace intended for frontend deployment.
- If configuring Vercel for this app, point the project root at `apps/client` or use equivalent settings that run this workspace's build.

The local controls adapter owns Semantic CSS, translated labels, and React Router links. Tooltip and popup-select composition comes from Tessellate's opt-in UI SDK subpaths; keep their existing 0.1.0-beta.24 peers pinned alongside the tarball. It uses `@tverderesi/tessellate/field` for labeled fields, `@tverderesi/tessellate/input` for native inputs, `@tverderesi/tessellate/textarea` for multiline composers, and `@tverderesi/tessellate/button` in unstyled mode for native buttons and router links. Keep SDK-only interaction primitives (including dialog triggers) where their behavior is needed.
