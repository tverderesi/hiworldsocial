# Profile privacy and content ownership rollout

Deploy the GraphQL server before deploying a client that queries `ownerId` or
`getUserById`. Publish the client after the server serves those fields. Older
clients can still query the existing `User.email` field, but receive null for
other accounts. Existing signed-in self, login, and registration responses still
include the account's own email; profile updates continue to require the
current password and now also require the account's authenticated session.

Posts retain their existing stable `user` references. New comments also store a
stable account ID. The GraphQL API exposes verified stored references as
`ownerId`; text and historical username snapshots are not rewritten on rename.
Do not restore username-based authorization when rolling back the client.

Comments (and any posts) without a stored owner remain visible but are not
self-deletable. Do not assign owners by looking up current usernames: a name may
have changed or been reused. If an ownership backfill is needed, first collect
trusted historical evidence tying individual content to immutable account IDs.
Review a dry run, back up the affected data, and only fill previously missing
references for verified records. Leave unverifiable records unassigned and use
authorized moderation for any required removals.
