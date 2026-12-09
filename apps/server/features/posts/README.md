# Posts backend

GraphQL verifies sessions in the existing resolvers and maps application
failures to the existing public errors. This feature owns public feed/detail
reads, post creation/deletion, authenticated likes and comment writes. Application use cases use
narrow ports and a clock; the Mongo adapter owns read ordering, ObjectId
conversion, and persistence. The read ports and use cases are testable without
GraphQL or MongoDB. The rate check uses the existing per-account time window with an injected clock.

| Operation | State / guard | Result |
| --- | --- | --- |
| Get feed | Public read | Newest-first posts from Mongo. |
| Get detail | Missing record | Existing GraphQL missing-post error. |
| Create post | Signed in, body valid, below quota | Persist the submitted body and verified creator. |
| Delete post | Signed-in ID matches the stored owner | Delete the record. |
| Toggle like | Signed in, current username has no like | Append that username and its profile picture with a timestamp, then save. |
| Toggle like | Signed in, current username has one or more likes | Remove the matching entries, then save. |
| Create comment | Signed in, non-blank body, post exists | Prepend with the verified actor's ID and save. |
| Delete comment | Signed-in ID equals saved owner ID | Remove the selected comment and save. |
| Delete comment | Legacy missing owner, mismatched account, or absent record | Leave unchanged and return the existing error. |

**Invariants and limits:** The client never supplies the actor. Username-based
likes are the existing data contract; comment authorization is based on stable
account ID, not on username. This extraction preserves historical mutation
ordering and Mongoose's existing save semantics. It adds no schema/migration,
transaction, retries, or toggle idempotency. Concurrent updates and replay
are not newly guaranteed; change those semantics separately with a disposable
database and compatibility tests.

Example operations: `{ getPosts { id body likeCount } }`,
`{ getPost(postId: "…") { id ownerId comments { id ownerId } } }`, and
`mutation { likePost(postId: "…") { id likeCount } }`. Comments retain
`createComment(postId:, body:)` and `deleteComment(postId:, commentId:)`
from the exported GraphQL schema. Writes require a signed-in actor. Missing
write targets map to `BAD_USER_INPUT`; deletion by a nonowner maps to
`FORBIDDEN`.

Post creation retains the existing non-atomic check-then-save rate limit.
Invalid input maps to `BAD_USER_INPUT`, cross-account deletion to
`FORBIDDEN`, and rate limiting to `TOO_MANY_REQUESTS` with the existing
retry-after extension. The transport and environment contract are unchanged.
