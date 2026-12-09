# Session

The provider mounted by the app owns the `Me` query and passes validated
session identity to route gates. Apollo remains the only API cache. Old
imports from `context/auth` and the shared query module are compatibility
exports while login, registration, profile, and menu features migrate.

| State | Event | Next state |
| --- | --- | --- |
| Checking | Network response contains valid account data | Signed in; adopt a supported account language. |
| Checking | Network settles without valid account data | Guest; remove the existing local token. |
| Guest | Login consumer supplies authenticated data | Signed in; retain existing token and language behavior. |
| Signed in | Logout consumer clears the application session | Guest; remove the local token. |

**Invariants:** A network read, not a stored token alone, bootstraps identity.
Incomplete account data cannot create a signed-in context. Invalid locale
strings do not mutate the in-use language. Token storage key, GraphQL query
selection, auth gate, login/logout mutation callers and cache policy stay
unchanged. Fixtures never use real credentials.

## Credentials

The existing login and registration routes keep their route gates, inputs,
localized API feedback, and redirects. Their feature form state owns one
active submission and preserves values after rejection. Services send the
same GraphQL operations and accept only structurally valid account data
before updating session Context. The server remains the source of all
credential and registration policy. Unrecognized failures show a generic
localized message without disclosing account data.

## Account menu

Guest language changes remain local. For a signed-in account, local language
changes immediately and server writes are serialized; the newest choice
wins. Failed saves leave the local choice usable. A pending language reply
cannot revive a signed-out session or replace a different account. Logout
continues to remove the local token and clear the shared Apollo cache after a
valid server response; a rejected request still clears local identity.
