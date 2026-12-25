"""Can one server carry this, and does one customer pay for itself? Change the inputs and run it again.

python docs/capacity.py
"""
# --- Inputs: what we believe today. Replace each one with a measured number as soon as you have it. ---
SHOPS = 200
VISITS_PER_SHOP_DAY = 1_500
REQUESTS_PER_VISIT = 12
PEAK_FACTOR = 6                 # the busiest minute is six times the average minute
QUESTIONS_PER_SHOP_MONTH = 3_000
INPUT_TOKENS, OUTPUT_TOKENS = 2_500, 300
MAIN_PRICE = (2.00, 10.00)      # dollars for one million input / output tokens
FAST_PRICE = (0.10, 0.50)
FAST_SHARE = 0.40               # order status and "talk to a person" go to the small model
NO_MODEL_SHARE = 0.10           # no source was found, so no model is called
PLAN_PRICE = 99
FIXED_COST_MONTH = 900          # servers, database, monitoring, for all shops together
MAX_AI_COST_PER_SHOP = 18


def price(rates: tuple[float, float]) -> float:
    return (INPUT_TOKENS * rates[0] + OUTPUT_TOKENS * rates[1]) / 1_000_000


average = SHOPS * VISITS_PER_SHOP_DAY * REQUESTS_PER_VISIT / 86_400
all_main = QUESTIONS_PER_SHOP_MONTH * price(MAIN_PRICE)
main_share = 1 - FAST_SHARE - NO_MODEL_SHARE
routed = QUESTIONS_PER_SHOP_MONTH * (main_share * price(MAIN_PRICE) + FAST_SHARE * price(FAST_PRICE))
fixed = FIXED_COST_MONTH / SHOPS
margin = PLAN_PRICE - routed - fixed

print(f"requests per second: average {average:.0f}, peak {average * PEAK_FACTOR:.0f}")
print(f"one answer: main model ${price(MAIN_PRICE):.4f}, fast model ${price(FAST_PRICE):.5f}")
for name, cost in (("everything on the main model", all_main), ("with routing", routed)):
    print(f"AI cost per shop, {name}: ${cost:.2f} -> {'fits' if cost <= MAX_AI_COST_PER_SHOP else 'too expensive'} (limit ${MAX_AI_COST_PER_SHOP})")
print(f"left from ${PLAN_PRICE} after AI and servers: ${margin:.2f} ({margin / PLAN_PRICE:.0%})")
