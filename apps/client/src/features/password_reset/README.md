# Password reset request boundary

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
