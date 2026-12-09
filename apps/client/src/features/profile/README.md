# Public profile

The profile dialog keeps its existing entry points: the site menu and feed
open it in place, and the post author and liker profile routes open it as
an overlay. Context consumes the feature hook. The hook selects a single
Apollo read, services own the GraphQL documents, and a Zod entity validates
the public fields before they render.

| Input | Read | Result |
| --- | --- | --- |
| Canonical owner ID | `getUserById` | Show that account or the existing not-found/error state. |
| Legacy username with no owner ID | `getUser` | Show the public legacy profile, if found. |
| No owner ID or username | None | Show the not-found state without an invalid request. |

**Invariants:** Canonical IDs take precedence. A failed ID lookup never
falls back to a username that could now belong to a different account.
The public query selects no email or session fields. Only the matching
signed-in account sees the edit affordance; the server owns authorization.
Apollo caching, accessibility, localized errors and close/back behavior stay
unchanged.

## Profile editing

The existing edit route keeps its signed-in gate, layout, fields, language
preview and return path. The feature provider owns the form, preserves input
on a rejected write and accepts one submission at a time. Only a validated
reply for the already-signed-in account can update local session state. Apollo
remains the shared cache; all permission checks stay on the server.
