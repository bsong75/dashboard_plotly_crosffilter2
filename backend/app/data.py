"""Deterministic sample dataset: e-commerce orders over the last 180 days.

Swap this module out for a real data source (database, warehouse query, CSV)
and keep the same record shape; the frontend only cares about the fields
returned by generate_orders().
"""

import random
from datetime import date, timedelta
from functools import lru_cache

# (name, sampling weight, lognormal mu, lognormal sigma) — mu sets the median
# price per category (median = e^mu).
CATEGORY_PROFILES = [
    ("Electronics", 18, 5.0, 0.55),
    ("Clothing", 26, 3.7, 0.50),
    ("Home & Garden", 20, 4.2, 0.60),
    ("Sports", 16, 3.9, 0.55),
    ("Beauty", 20, 3.2, 0.45),
]

REGIONS = [("West", 28), ("South", 30), ("Midwest", 22), ("Northeast", 20)]

# States per census region with rough population weights; region is sampled
# first, then a state within it, so region and state always agree.
REGION_STATES = {
    "West": [
        ("CA", 39), ("WA", 8), ("AZ", 7), ("CO", 6), ("OR", 4), ("UT", 3),
        ("NV", 3), ("NM", 2), ("ID", 2), ("HI", 1), ("MT", 1), ("AK", 1),
        ("WY", 1),
    ],
    "Midwest": [
        ("IL", 13), ("OH", 12), ("MI", 10), ("IN", 7), ("WI", 6), ("MN", 6),
        ("MO", 6), ("IA", 3), ("KS", 3), ("NE", 2), ("SD", 1), ("ND", 1),
    ],
    "South": [
        ("TX", 30), ("FL", 22), ("GA", 11), ("NC", 11), ("VA", 9), ("TN", 7),
        ("MD", 6), ("SC", 5), ("AL", 5), ("LA", 5), ("KY", 4), ("OK", 4),
        ("AR", 3), ("MS", 3), ("WV", 2), ("DE", 1), ("DC", 1),
    ],
    "Northeast": [
        ("NY", 20), ("PA", 13), ("NJ", 9), ("MA", 7), ("CT", 4), ("NH", 1),
        ("ME", 1), ("RI", 1), ("VT", 1),
    ],
}

DAYS = 180
MAX_AMOUNT = 600.0


@lru_cache(maxsize=1)
def generate_orders(n: int = 5000, seed: int = 42) -> list[dict]:
    rng = random.Random(seed)
    end = date.today()

    cat_names = [c[0] for c in CATEGORY_PROFILES]
    cat_weights = [c[1] for c in CATEGORY_PROFILES]
    cat_params = {c[0]: (c[2], c[3]) for c in CATEGORY_PROFILES}
    region_names = [r[0] for r in REGIONS]
    region_weights = [r[1] for r in REGIONS]
    state_lists = {
        region: ([s[0] for s in states], [s[1] for s in states])
        for region, states in REGION_STATES.items()
    }

    orders = []
    for i in range(n):
        # Recent days weighted more heavily (mild growth trend), weekends
        # thinned out via rejection sampling.
        while True:
            offset = int(DAYS * rng.betavariate(1.0, 1.6))
            day = end - timedelta(days=offset)
            if day.weekday() < 5 or rng.random() < 0.65:
                break

        category = rng.choices(cat_names, weights=cat_weights)[0]
        mu, sigma = cat_params[category]
        amount = min(rng.lognormvariate(mu, sigma), MAX_AMOUNT)

        region = rng.choices(region_names, weights=region_weights)[0]
        names, weights = state_lists[region]

        orders.append(
            {
                "id": i + 1,
                "date": day.isoformat(),
                "category": category,
                "region": region,
                "state": rng.choices(names, weights=weights)[0],
                "amount": round(amount, 2),
                "quantity": rng.choices([1, 2, 3, 4], weights=[62, 24, 10, 4])[0],
            }
        )
    return orders
