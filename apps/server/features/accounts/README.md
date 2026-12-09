# Accounts backend

Apollo verifies the viewer in the GraphQL resolver. Feature-owned read
use cases receive only a verified account ID or no viewer. The Mongo
adapter keeps the existing profile projection and identifier check. The
domain decides which fields the viewer may see; it does not parse a request
or persist data.

| Request | Guard | Result |
| --- | --- | --- |
| Public profile by username or ID, or public list | Anonymous or a different viewer | Public identity only; private email and preference fields are null. |
| Public profile | Viewer ID matches profile ID | Include the account's own email and language. Never include a token. |
| `me` | No verified viewer | Return null without fetching an account. |
| `me` | Verified viewer and account exists | Return that account's identity and private fields, without a token. |
| Public profile by ID | Malformed ID or no matching record | Return null, with no username fallback. |

Authorization compares stable IDs, not current display names. No read
changes data, and schema and wire behavior are unchanged. Authentication,
registration, profile edits and preferences remain separate from this
read slice. Tests use fake ports and Apollo fixtures only.
