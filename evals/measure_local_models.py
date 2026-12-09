"""Measure the local models on the held-out exam with the app's own request settings.

Usage: python evals/measure_local_models.py distil/runs/d1/output/test.jsonl out.json trained08=8080 base08=8082 trained4b=8081

Each name=port is a running llama-server. Add :N after the port to use only the first N cases.
"""

import json
import re
import statistics
import sys
import time
import urllib.request
from pathlib import Path

KEYS = {
    "assigned_slot",
    "photo_action",
    "hazards",
    "source_conflict",
    "missing_slots",
    "spoken_prompt",
}


def ask(port: int, system: str, user: str) -> tuple[str, float]:
    body = json.dumps(
        {
            "model": "local",
            "temperature": 0.0,
            "max_tokens": 256,
            "cache_prompt": True,
            "chat_template_kwargs": {"enable_thinking": False},
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
        }
    ).encode()
    req = urllib.request.Request(
        f"http://127.0.0.1:{port}/v1/chat/completions",
        data=body,
        headers={"Content-Type": "application/json"},
    )
    t0 = time.perf_counter()
    with urllib.request.urlopen(req, timeout=180) as r:
        out = json.loads(r.read())
    ms = (time.perf_counter() - t0) * 1000.0
    msg = out["choices"][0]["message"]
    return (msg.get("content") or msg.get("reasoning_content") or ""), ms


def parse(text: str):
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip())
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL).strip()
    try:
        obj = json.loads(text)
    except ValueError:
        return None
    return obj if isinstance(obj, dict) and KEYS <= set(obj) else None


def codes(h) -> set[str]:
    out = set()
    for x in h or []:
        out.add(x.get("code") if isinstance(x, dict) else str(x))
    return {c for c in out if c}


def has_conflict(sc) -> bool:
    return bool(sc.get("has_conflict")) if isinstance(sc, dict) else bool(sc)


def run(name: str, port: int, rows: list[dict]) -> dict:
    lat, valid, slot_ok = [], 0, 0
    hz_exp = hz_hit = cf_exp = cf_hit = 0
    for i, row in enumerate(rows):
        sys_msg, user_msg, gold_msg = (
            row["messages"][0]["content"],
            row["messages"][1]["content"],
            row["messages"][2]["content"],
        )
        gold = json.loads(gold_msg)
        text, ms = ask(port, sys_msg, user_msg)
        if i > 0:  # first call warms the prompt cache
            lat.append(ms)
        pred = parse(text)
        if pred:
            valid += 1
            slot_ok += pred.get("assigned_slot") == gold.get("assigned_slot")
        g = codes(gold.get("hazards"))
        hz_exp += len(g)
        hz_hit += len(g & codes(pred.get("hazards"))) if pred else 0
        if has_conflict(gold.get("source_conflict")):
            cf_exp += 1
            cf_hit += bool(pred) and has_conflict(pred.get("source_conflict"))
        print(f"{name} {i + 1}/{len(rows)} {ms:.0f} ms", file=sys.stderr, flush=True)
    n = len(rows)
    return {
        "model": name,
        "cases": n,
        "json_valid_rate": round(valid / n, 4),
        "hazard_recall": round(hz_hit / hz_exp, 4) if hz_exp else None,
        "conflict_recall": round(cf_hit / cf_exp, 4) if cf_exp else None,
        "exact_slot_match": round(slot_ok / n, 4),
        "latency_ms_mean": round(statistics.mean(lat), 1),
        "latency_ms_p50": round(statistics.median(lat), 1),
        "hazards_expected": hz_exp,
        "conflicts_expected": cf_exp,
    }


def main() -> None:
    exam, out_path, specs = sys.argv[1], sys.argv[2], sys.argv[3:]
    rows = [
        json.loads(line)
        for line in Path(exam).read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    results = []
    for spec in specs:
        name, rest = spec.split("=")
        port, _, limit = rest.partition(":")
        sel = rows[: int(limit)] if limit else rows
        results.append(run(name, int(port), sel))
        Path(out_path).write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
