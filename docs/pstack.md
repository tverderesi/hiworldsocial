# HiWorld verification contract (PStack)

Follow the shared [verification PStack](https://github.com/tverderesi/arch_docs/blob/main/verification-pstack.md).
The existing feature READMEs own detailed transitions; this map connects them
to the supported surface and observable proof. Keep the GraphQL schema and
single Apollo cache authoritative; never use the production database as a fixture.

| Entry point | State owner / invariant | Observable outcome and evidence |
| --- | --- | --- |
| Login/register, app bootstrap, logout | [Client session](../apps/client/src/features/session/README.md), [account application](../apps/server/features/accounts/README.md); a stored Bearer token alone is not verified identity; reject malformed accounts, preserve rejected inputs | Guest versus authenticated routes, matching identity and locale, local token cleared on logout; session, route, register, account and HTTP tests |
| Public profile and own profile/language edits | [Client profile](../apps/client/src/features/profile/README.md), account application; verified account ID owns private fields and edits, not display name; latest locale choice wins | Public queries omit email and preference for other viewers; rejected edits do not save, stale locale responses cannot restore identity; profile, account, menu tests |
| Feed, detail, create post, likes, comments and deletion | [Client posts](../apps/client/src/features/posts/README.md), [server posts](../apps/server/features/posts/README.md); Apollo cache follows accepted responses, server checks actual actor and stored owner ID | Newest-first reads, guarded writes, retained drafts after rejection; foreign/legacy owner cannot delete; posts domain/resolver, read/like and HTTP fixtures verify boundaries |
| Password reset request and completion | [Client reset](../apps/client/src/features/password_reset/README.md), [server reset](../apps/server/features/password_reset/README.md); generic request response, hashed expiring token, rollback on mail failure, no password write on invalid token | Fake repository, clock and mailer exercise request, delivery failure, completion, expired/invalid inputs; client forms preserve feedback |

## Reproducible gates

Node 24 and pinned pnpm 10.33.2; run from the repository root.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm lint
pnpm typecheck
pnpm schema:check
node --test automation/hiworld-patch.test.cjs
pnpm test
pnpm build
```

These are the existing `.github/workflows/ci.yml` gates. Schema export must
leave the tracked client schema unchanged. Build produces the client Vite
distribution and server Node bundle with its GraphQL schema. For the concrete
transport proof, run `pnpm --filter @hiworld/server exec vitest run server.test.ts`:
the real Express/Apollo app serves loopback HTTP, using synthetic signed
tokens and intercepted model operations only. The ownership journey
reads a public fixture, rejects anonymous/expired/foreign and legacy-owner
deletions, accepts the actual owner, then observes changed public detail.
It does not connect to MongoDB, send email, or use a real account.
Resolver execution, domain fake ports and React Testing Library/jsdom
cover complementary boundaries, not a deployed end-to-end browser.

## Scope and gaps

- Existing username-based likes are not rewritten into ID-based likes.
  Mongo save semantics, concurrent toggles, uniqueness/rate-limit races
  and reset token concurrency are not proven by sequential mocked tests.
- Logout clears local credentials; it does not revoke an issued JWT.
  Do not describe the current Bearer implementation as cookie authentication.
- No automatic real-browser or disposable Mongo journey is part of this
  CI; verify material UI/persistence changes with the built client and
  separately configured disposable Mongo and Mailpit, not live accounts.
- A green exact-head PR and main CI demonstrate the above checks on their
  respective trees. Main's Vercel status notification is not evidence of
  a live release or of production mail, data integrity, or account behavior.
  Deployment/runtime checks are separate, read-only unless explicitly authorized.
