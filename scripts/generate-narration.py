"""Generate narration MP3 files from scripts/narration-items.json.

Voice: zh-CN-YunyangNeural, neutral broadcast male, rate -6%.
Existing files are skipped unless --force is passed.
"""
from __future__ import annotations

import asyncio
import json
import os
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
ITEMS_PATH = ROOT / "scripts" / "narration-items.json"
OUT_DIR = ROOT / "public" / "audio" / "narration"
RATE = "-6%"
CONCURRENCY = 5


async def generate_one(item: dict, sem: asyncio.Semaphore, force: bool) -> tuple[str, str, int]:
    safe_id = item["id"]
    if not all(c.isalnum() or c in "-_" for c in safe_id):
        raise ValueError(f"unsafe narration id: {safe_id}")
    out = OUT_DIR / f"{safe_id}.mp3"
    if out.exists() and out.stat().st_size > 1024 and not force:
        return safe_id, "skip", out.stat().st_size
    async with sem:
        last_error: Exception | None = None
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(
                    item["text"], item.get("voice", "zh-CN-YunyangNeural"), rate=RATE
                )
                await communicate.save(str(out))
                size = out.stat().st_size
                if size < 1024:
                    raise RuntimeError(f"generated file too small: {size}")
                return safe_id, "ok", size
            except Exception as exc:  # noqa: BLE001 - retry transient network errors
                last_error = exc
                await asyncio.sleep(1.2 * (attempt + 1))
        raise RuntimeError(f"{safe_id}: {last_error}")


async def main(force: bool) -> None:
    items = json.loads(ITEMS_PATH.read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(CONCURRENCY)
    tasks = [asyncio.create_task(generate_one(item, sem, force)) for item in items]
    counts = {"ok": 0, "skip": 0}
    total_bytes = 0
    failures: list[str] = []
    for idx, task in enumerate(asyncio.as_completed(tasks), 1):
        try:
            _, status, size = await task
            counts[status] += 1
            total_bytes += size
        except Exception as exc:  # noqa: BLE001
            failures.append(str(exc))
        if idx % 25 == 0 or idx == len(tasks):
            print(f"progress {idx}/{len(tasks)} ok={counts['ok']} skip={counts['skip']} fail={len(failures)}", flush=True)
    print(
        json.dumps(
            {
                "total": len(items),
                "ok": counts["ok"],
                "skip": counts["skip"],
                "failed": len(failures),
                "bytes": total_bytes,
                "failures": failures[:20],
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    if failures:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main("--force" in sys.argv))
