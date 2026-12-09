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
changes data, and schema and wire behavior are unchanged. Tests use fake
ports and Apollo fixtures only.

## Authentication and profile writes

Login and registration validate the same inputs and issue the same signed
session token through a port. Profile updates load the verified actor's
editable snapshot, validate the existing password and field constraints in
the same order, and save only after those checks pass. The client cannot
choose the destination identity. The menu language operation persists one
supported locale on the verified account and returns account state without
issuing a token. Logout retains the API's existing acknowledgement;
credentials are cleared by the client, not revoked server-side.

| Operation | Guard | Outcome |
| --- | --- | --- |
| Login | Account lookup and matching password | Return account state and signed session token. |
| Register | Valid input, unique username and email | Persist password hash and profile fields, then issue a token. |
| Update profile | Verified account, existing password verified and requested fields valid | Commit one save and issue a token for the same account. |
| Update language | Supported locale and verified account | Commit locale to that account with no new token. |
| Any rejected write | Validation, ownership, uniqueness, or authorization failure | Preserve existing GraphQL code/field messages and do not save. |

The existing uniqueness check-then-save and token expiry/revocation behavior
are unchanged; this migration adds no database index, transaction, or global
rate-limit policy. Authentication, mail and crypto remain external to
domain rules.

Representative reads: `{ me { id username preferredLanguage } }` and
`query Account($id: ID!) { getUserById(id: $id) { id username } }`.
The exported GraphQL schema defines the login, registration, account update
and language arguments; Apollo fixture tests preserve their public error shapes.
