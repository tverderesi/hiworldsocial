# Posts and feed

The public feed at `/` and individual posts at `/posts/:id` use the same
Apollo client and normalized cache as the rest of HiWorld. Each route mounts
only its own read provider. Components consume that provider or validated data
passed from it; the feature owns the GraphQL documents, read orchestration and
Zod entities.

| Read state | Event | Visible result |
| --- | --- | --- |
| Pending | Apollo has no result yet | Keep the existing route loading presentation. |
| Ready | Valid GraphQL data arrives | Render cards or details in the server order. |
| Unavailable | Missing, malformed, or failed response | Preserve the empty feed or existing post-not-found presentation. |
| Ready | Apollo normalizes a post or comment write | Re-read and validate the updated snapshot without a second cache. |

**Invariants:** A missing route ID never requests a post. GraphQL permits null
list entries; they are omitted rather than passed to card or comment rendering.
A missing legacy owner ID never grants delete controls. Route links, query
selections, ownership checks, and visuals stay unchanged.


## Writes

Posting, commenting, liking, and deletion keep the existing GraphQL operations.
Feature Context supplies their handlers; hooks own pending form state and
services own GraphQL calls and cache writes. The server remains authoritative
for authorization and validation.

| State | Event / guard | Next state |
| --- | --- | --- |
| Ready or failed | Submit or toggle | Pending; keep the editor text and the existing cache snapshot. |
| Pending | Repeat activation of the same control | Pending; do not issue a second request. |
| Pending | Valid reply | Ready; update the shared Apollo cache and clear only the draft that was submitted. |
| Pending | Rejected reply | Failed; preserve user input, do not guess a like state, and keep the existing feedback. |

A guest like remains a login link. Like state is derived from the returned
likes, not a second local store. A confirmed post deletion removes it from
the feed and makes its detail cache entry null. A post route change clears
the previous comment draft. Tests use disposable in-memory GraphQL results only.
