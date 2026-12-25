# What we build, and for whom

**Problem.** A small shop gets the same questions all day: "how long is the return window", "where is my order".
People wait hours for an answer that is already written in the policy.

**Users.** The customer who wants an answer now. The support agent who wants only the hard cases. The shop admin who pays the bill.

## Must have (version 1)

| # | The user can | It is done when |
|---|---|---|
| 1 | browse and order | 20 people buy the last piece and exactly one gets it |
| 2 | press "buy" twice by mistake | one order exists |
| 3 | ask about a policy | the answer shows its source, or says "I do not know" |
| 4 | ask about their own order | nobody else's order is ever shown |
| 5 | ask for a refund | an agent decides; the money moves once |
| 6 | (admin) add a policy | the assistant uses it within a minute |
| 7 | (admin) see and stop the spending | there is a number and a switch |

## Not now

Real payments. Voice. A mobile app. More than one currency. Training our own model.

## Numbers we promise

| Promise | Target |
|---|---|
| Availability | 99.9% a month, which is about 43 minutes of failure |
| Catalog, p95 | 120 ms or less |
| Place an order, p95 | 150 ms or less |
| First event of an answer, p95 | 450 ms or less |
| Answers that point to a real source | 92% or more |
| AI cost for one shop | $18 a month or less, from a $99 plan |

`python docs/capacity.py` shows where the last number comes from.
