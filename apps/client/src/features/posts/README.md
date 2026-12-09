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
selections, ownership checks, and visuals stay unchanged. Existing write code
temporarily imports the canonical feature queries for cache updates.
