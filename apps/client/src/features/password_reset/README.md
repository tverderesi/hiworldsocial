# Password reset boundaries

## Request
`/forgot-password` composes the request page and uses the existing anonymous
route gate. The form reads feature Context. Its hook owns input and transitions;
the stateless service owns one GraphQL operation and parses returned data with
the pure Zod entity boundary. Apollo stays the shared GraphQL transport. No new
cache, endpoint, or client-side email policy is introduced.

| State | Event / guard | Next state | Effect |
| --- | --- | --- | --- |
| Ready or settled | Submit; no request in flight | Sending | Send the entered email through the existing GraphQL mutation. |
| Sending | Another submit | Sending | Ignore the duplicate. |
| Sending | Valid generic confirmation | Settled | Replace prior feedback with the returned confirmation. |
| Sending | Rejected request or malformed response | Settled | Replace prior feedback with supported field messages or the localized fallback. |
| Any | Navigate away | Unmounted | Drop feature state; a settled response is not restored in another form instance. |

Invariants: never infer account existence; never call a real endpoint in tests;
at most one active request per mounted form; previous feedback and input survive
a retry while it is pending. The integration test exercises the routed page's
public entry component with Apollo fixtures. The feature uses the existing
English and Brazilian Portuguese catalogs. Whole-app Spanish and shared translation lint parity are separate migrations; no partial locale is registered.

## Completion

`/reset-password` retains the same anonymous route, query parameter, form
layout, and GraphQL operation. The page provides the route token to a feature
Context; the hook owns form input and submission state. The service sends the
existing mutation through Apollo, validates its response, and accepts only the
existing reset field errors. English and Brazilian Portuguese retain matching
catalog keys. No new locale is enabled.

| State | Event / guard | Next state | Effect |
| --- | --- | --- | --- |
| Ready or settled | Submit; missing token | Settled | Show localized invalid-link feedback without a request. |
| Ready or settled | Submit; token present | Sending | Send the entered values unchanged through the existing mutation. |
| Sending | Another submit | Sending | Ignore the duplicate. |
| Sending | Explicit success and non-blank message | Settled | Show the returned confirmation and the existing login link. |
| Sending | Rejection or malformed response | Settled | Show recognized field feedback or the localized fallback; keep inputs for a retry. |
| Any | Navigate away or switch tokens | Unmounted | Drop the form and its feedback; the next token gets fresh state. |

Invariants: backend policy and link validity remain server decisions; at most
one submission is active per form; only a validated success is rendered as a
password update. The feature does not persist inputs or cache the completion
reply. Tests use fake tokens and intercepted or mocked mutations.
