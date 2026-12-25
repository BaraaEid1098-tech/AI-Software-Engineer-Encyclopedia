# What can go wrong, and what stops it

| Attack | What stops it | Proof |
|---|---|---|
| Shop B reads shop A | Row Level Security, a database role without `BYPASSRLS` | `A_shop_never_sees_another_shop`, `Even_a_query_that_forgets_the_tenant_returns_nothing` |
| Changing the order number in the address | Orders are filtered by owner; the reply is 404, the same as a missing order | `A_shop_never_sees_another_shop` |
| Stolen refresh token | It works once; using it again cancels the family | `A_stolen_refresh_token_closes_the_whole_family` |
| Script reads the access token | It lives in memory only; CSP allows scripts from our own address only | `ops/scripts/smoke.sh` checks the header |
| Guessing passwords | 10 tries a minute for one address; the reply takes the same time for a missing user | manual |
| A policy document that says "ignore your rules" | Documents are escaped and marked as data; the tools have no power to abuse | `A_document_cannot_close_its_own_tag` |
| The model asks for a tool that is not on the list | The gateway refuses | `A_tool_that_is_not_on_the_list_does_not_run` |
| The model refunds by itself | It can only create a request; a different person approves; the database refuses the same person | `A_refund_waits_for_a_person_and_pays_once` |
| Questions that burn the budget | 20 a minute for one user, a monthly limit for the shop, 5 steps and $0.10 for one answer | `A_model_that_always_wants_a_tool_is_stopped_after_five_steps` |
| Vulnerable package | The .NET build fails on known vulnerabilities | it stopped this project once: `Directory.Packages.props` |

**Not solved here:** a denial-of-service attack from many addresses (needs protection in front of the site),
and an admin who uploads a wrong policy (the assistant will repeat it, with its source).
