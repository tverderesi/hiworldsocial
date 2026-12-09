# Password reset backend

Apollo passes the request email and existing address-key source to the
feature. The application owns the reset transitions and abuse limits; adapters
own Mongo saves, crypto, localized email, and the transport error shape.

| State | Event or guard | Result |
| --- | --- | --- |
| Request | Invalid email, no account, IP limit, or account limit | Return the same generic acknowledgment; do not send mail. |
| Request | Eligible account | Persist only a 30-minute token hash, update counters, then send the token using existing mail copy. |
| Token saved | Mail send rejected | Restore the previous reset state and log a non-sensitive delivery failure. |
| Complete | Password mismatch, validation error, missing or expired token | Return the existing field error with no password write. |
| Complete | Valid token and password | Replace the password hash and clear reset fields in the same existing save. |

**Invariants and limits:** Public acknowledgement never claims an account
exists. IP and per-account limits and all GraphQL error fields remain
unchanged. The cleartext token is used only for the email link; it is not
stored or logged. The restored state is the snapshot from before sending;
concurrency, retry, and single-use guarantees are unchanged from the
existing Mongo save behavior. Application tests use a fake clock, mailer,
and repository. No production email or account data is used.
