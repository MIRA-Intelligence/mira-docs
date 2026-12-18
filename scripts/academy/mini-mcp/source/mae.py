"""Mean absolute error for two equally long lists of measurements."""

import json
import math
from pathlib import Path
from statistics import mean


def mae(actual: list[float], predicted: list[float]) -> float:
    """Return the mean absolute difference between paired observations."""
    if not isinstance(actual, list) or not isinstance(predicted, list):
        raise ValueError("actual and predicted must be lists")
    if not actual or len(actual) != len(predicted):
        raise ValueError("lists must be nonempty and have equal length")
    for values in (actual, predicted):
        if not all(type(x) in (int, float) and math.isfinite(x) for x in values):
            raise ValueError("expected finite numbers")
    result = float(mean(abs(a - p) for a, p in zip(actual, predicted)))
    if not math.isfinite(result):
        raise ValueError("result exceeds floating-point range")
    return result


if __name__ == "__main__":
    sample = Path(__file__).with_name("example.json")
    print(mae(**json.loads(sample.read_text(encoding="utf-8"))))
