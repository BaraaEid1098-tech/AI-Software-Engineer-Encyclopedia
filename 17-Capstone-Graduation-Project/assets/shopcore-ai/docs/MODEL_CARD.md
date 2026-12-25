# The three models

| | Intent classifier | Search | Answer |
|---|---|---|---|
| What it is | logistic regression on pieces of words | hashed words + full text + word-coverage reranker | `demo`, or a model you choose |
| Learned from | 175 sentences written by hand | nothing; it uses a word list | – |
| Checked with | 60 other sentences | 147 questions | 175 questions |
| Result | macro-F1 0.932 | right source in 95.2% | right fact in 90.5% |
| Weak at | short greetings ("good morning"), long English questions | words outside the list, English | questions that need two sources: `demo` uses only the best one |

**Do not use it for** legal or medical advice, or to decide about people.

**Data.** Questions and answers are stored for the conversation and removed by `DELETE /api/v1/users/{id}/personal-data`.
With a real provider, the question and the policy pieces leave your servers. Say this in the privacy page.

**A person decides** every refund. An admin can switch the assistant off at any moment.
