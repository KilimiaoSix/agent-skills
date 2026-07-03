#!/usr/bin/env python3
"""
Score original camera JPG photos with one fixed multimodal prompt, then export CSV and PDF.

Usage:
  OPENAI_API_KEY=... ./llm_photo_review.py --photos-dir ~/Pictures/20260504

The script only includes original camera JPG files matching DSCF*.JPG by default,
so generated contact sheets, RAW files, and videos are ignored.
"""

from __future__ import annotations

import argparse
import base64
import csv
import json
import os
import sys
import time
import textwrap
import urllib.error
import urllib.request
import http.client
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.platypus import (
    Image as PdfImage,
    LongTable,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


DEFAULT_MODEL = "gpt-4o"
DEFAULT_BASE_URL = "https://api.openai.com/v1"

SYSTEM_PROMPT = """你是一位严厉但懂街拍、旅行纪实和日常影像的摄影编辑。
你的任务不是判断照片是否清晰漂亮，而是判断它是否值得被选入一组作品或旅行相册。

你必须对每张照片使用同一套评分标准，不要因为题材不同而更换标准。
如果照片是夜景、暗调、模糊、倾斜或曝光不完美，但它有氛围、故事、瞬间感或形式感，可以给高分。
如果照片只是清楚、曝光正常、颜色鲜艳，但主体弱、画面普通、没有观看理由，应给低分。

评分维度：
1. 主体与观看理由：画面是否有明确主体、视觉焦点、让人停留的理由。
2. 构图与形式：线条、层次、留白、边框、前中后景、画面平衡是否成立。
3. 瞬间与故事：人物关系、动作、偶然性、场景信息、情绪或叙事潜力。
4. 光影与色彩：光线是否有质感，色彩是否形成情绪或层次，而不是单纯鲜艳。
5. 编辑潜力：是否值得后期、裁切、纳入成组叙事；是否有可救回的审美空间。
6. 技术保底：失焦、手抖、过曝、欠曝、遮挡等是否严重破坏观看；技术不是主因，但不能完全忽略。

输出必须是 JSON，不要输出 Markdown，不要解释 JSON 之外的任何内容。
"""

USER_PROMPT = """请按同一套标准为这张照片打分。请务必严格、克制，不要把普通清楚的照片评得太高。

返回 JSON 格式：
{
  "score": 0-100 的整数,
  "grade": "A|B|C|D|E",
  "keep_decision": "精选|可留|一般|淘汰",
  "tags": ["最多 5 个中文短标签"],
  "strengths": "一句话说明最值得保留的点",
  "weaknesses": "一句话说明主要问题",
  "edit_suggestion": "一句话说明建议后期或裁切方向",
  "reason": "两三句话，像摄影编辑给选片意见，不要泛泛而谈"
}

分档参考：
A 85-100：强烈建议精选，能独立成立或作为组照关键图。
B 75-84：值得保留，有明确画面感或故事性。
C 60-74：可作为记录或备选，需要题材上下文支撑。
D 45-59：普通或问题较多，不建议优先保留。
E 0-44：明显失败、重复、无观看理由或技术严重影响。
"""


@dataclass
class PhotoResult:
    file: str
    score: int
    grade: str
    keep_decision: str
    tags: str
    strengths: str
    weaknesses: str
    edit_suggestion: str
    reason: str
    model: str
    path: str


def expand_path(value: str) -> Path:
    return Path(value).expanduser().resolve()


def photo_files(photos_dir: Path, pattern: str) -> list[Path]:
    return sorted(
        p for p in photos_dir.glob(pattern)
        if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg"}
    )


def make_image_data_url(path: Path, max_side: int, quality: int) -> str:
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
        buf = BytesIO()
        im.save(buf, format="JPEG", quality=quality, optimize=True)
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{encoded}"


def extract_json(text: str) -> dict[str, Any]:
    text = text.strip()
    if text.startswith("```"):
        text = text.strip("`")
        text = text.removeprefix("json").strip()
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError(f"No JSON object found in model output: {text[:200]}")
    return json.loads(text[start:end + 1])


def call_openai(
    *,
    api_key: str,
    base_url: str,
    model: str,
    image_data_url: str,
    timeout: int,
    max_retries: int,
) -> dict[str, Any]:
    payload = {
        "model": model,
        "temperature": 0.2,
        "max_output_tokens": 700,
        "input": [
            {
                "role": "system",
                "content": [{"type": "input_text", "text": SYSTEM_PROMPT}],
            },
            {
                "role": "user",
                "content": [
                    {"type": "input_text", "text": USER_PROMPT},
                    {"type": "input_image", "image_url": image_data_url},
                ],
            },
        ],
    }
    data = json.dumps(payload).encode("utf-8")
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    responses_url = f"{base_url.rstrip('/')}/responses"
    last_error: Exception | None = None
    for attempt in range(max_retries + 1):
        req = urllib.request.Request(responses_url, data=data, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            text = body.get("output_text")
            if not text:
                parts: list[str] = []
                for item in body.get("output", []):
                    for content in item.get("content", []):
                        if content.get("type") in {"output_text", "text"}:
                            parts.append(content.get("text", ""))
                text = "\n".join(parts)
            return extract_json(text)
        except (
            urllib.error.HTTPError,
            urllib.error.URLError,
            TimeoutError,
            http.client.RemoteDisconnected,
            ValueError,
            json.JSONDecodeError,
        ) as exc:
            last_error = exc
            if attempt >= max_retries:
                break
            sleep_for = min(30, 2 ** attempt)
            time.sleep(sleep_for)
    raise RuntimeError(f"OpenAI request failed after retries: {last_error}")


def normalize_result(raw: dict[str, Any], path: Path, model: str) -> PhotoResult:
    score = int(raw.get("score", 0))
    score = max(0, min(100, score))
    grade = str(raw.get("grade") or grade_for_score(score)).upper()[:1]
    if grade not in {"A", "B", "C", "D", "E"}:
        grade = grade_for_score(score)
    tags_value = raw.get("tags", [])
    if isinstance(tags_value, list):
        tags = " / ".join(str(x) for x in tags_value[:5])
    else:
        tags = str(tags_value)
    return PhotoResult(
        file=path.name,
        score=score,
        grade=grade,
        keep_decision=str(raw.get("keep_decision", "")),
        tags=tags,
        strengths=str(raw.get("strengths", "")),
        weaknesses=str(raw.get("weaknesses", "")),
        edit_suggestion=str(raw.get("edit_suggestion", "")),
        reason=str(raw.get("reason", "")),
        model=model,
        path=str(path),
    )


def grade_for_score(score: int) -> str:
    if score >= 85:
        return "A"
    if score >= 75:
        return "B"
    if score >= 60:
        return "C"
    if score >= 45:
        return "D"
    return "E"


def load_existing(csv_path: Path) -> dict[str, PhotoResult]:
    if not csv_path.exists():
        return {}
    existing: dict[str, PhotoResult] = {}
    with csv_path.open(newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            existing[row["file"]] = PhotoResult(
                file=row["file"],
                score=int(row["score"]),
                grade=row["grade"],
                keep_decision=row.get("keep_decision", ""),
                tags=row.get("tags", ""),
                strengths=row.get("strengths", ""),
                weaknesses=row.get("weaknesses", ""),
                edit_suggestion=row.get("edit_suggestion", ""),
                reason=row.get("reason", ""),
                model=row.get("model", ""),
                path=row.get("path", ""),
            )
    return existing


def load_error_files(error_path: Path) -> set[str]:
    if not error_path.exists():
        return set()
    with error_path.open(newline="", encoding="utf-8-sig") as f:
        return {row["file"] for row in csv.DictReader(f) if row.get("file")}


def write_csv(csv_path: Path, rows: list[PhotoResult]) -> None:
    fields = [
        "file",
        "score",
        "grade",
        "keep_decision",
        "tags",
        "strengths",
        "weaknesses",
        "edit_suggestion",
        "reason",
        "model",
        "path",
    ]
    tmp_path = csv_path.with_suffix(csv_path.suffix + ".tmp")
    with tmp_path.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        for r in sorted(rows, key=lambda x: (-x.score, x.file)):
            writer.writerow(r.__dict__)
    os.replace(tmp_path, csv_path)


def write_status(status_path: Path, status: dict[str, Any]) -> None:
    tmp_path = status_path.with_suffix(status_path.suffix + ".tmp")
    with tmp_path.open("w", encoding="utf-8") as f:
        json.dump(status, f, ensure_ascii=False, indent=2)
    os.replace(tmp_path, status_path)


def append_error(error_path: Path, path: Path, message: str) -> None:
    exists = error_path.exists()
    with error_path.open("a", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=["file", "path", "error"])
        if not exists:
            writer.writeheader()
        writer.writerow({"file": path.name, "path": str(path), "error": message})


def pdf_thumb(path: str, width_mm: float = 28) -> PdfImage:
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((360, 360), Image.Resampling.LANCZOS)
        buf = BytesIO()
        im.save(buf, format="JPEG", quality=85)
        buf.seek(0)
        ratio = im.height / max(im.width, 1)
    img = PdfImage(buf, width=width_mm * mm, height=width_mm * ratio * mm)
    return img


def short(text: str, limit: int) -> str:
    text = " ".join(str(text).split())
    if len(text) <= limit:
        return text
    return text[:limit - 1] + "..."


def write_pdf(pdf_path: Path, rows: list[PhotoResult], title: str) -> None:
    pdfmetrics.registerFont(UnicodeCIDFont("STSong-Light"))
    styles = getSampleStyleSheet()
    normal = styles["BodyText"]
    normal.fontName = "STSong-Light"
    normal.fontSize = 7
    normal.leading = 9
    heading = styles["Heading1"]
    heading.fontName = "STSong-Light"
    heading.fontSize = 16

    doc = SimpleDocTemplate(
        str(pdf_path),
        pagesize=landscape(A4),
        rightMargin=9 * mm,
        leftMargin=9 * mm,
        topMargin=9 * mm,
        bottomMargin=9 * mm,
    )
    sorted_rows = sorted(rows, key=lambda x: (-x.score, x.file))
    story: list[Any] = [
        Paragraph(title, heading),
        Paragraph(
            f"Photos: {len(sorted_rows)}. Scored with one fixed prompt. Model: {sorted_rows[0].model if sorted_rows else ''}.",
            normal,
        ),
        Spacer(1, 4 * mm),
    ]

    summary_data = [["Grade", "Count", "Meaning"]]
    meanings = {
        "A": "精选",
        "B": "值得保留",
        "C": "备选/记录",
        "D": "普通",
        "E": "淘汰",
    }
    for grade in ["A", "B", "C", "D", "E"]:
        count = sum(1 for r in sorted_rows if r.grade == grade)
        summary_data.append([grade, str(count), meanings[grade]])
    summary = Table(summary_data, colWidths=[18 * mm, 18 * mm, 35 * mm])
    summary.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eeeeee")),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#cccccc")),
        ("FONT", (0, 0), (-1, -1), "STSong-Light", 8),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    story.extend([summary, PageBreak()])

    table_data: list[list[Any]] = [[
        "Thumb",
        "File",
        "Score",
        "Tags",
        "Strength",
        "Weakness / Edit",
        "Reason",
    ]]
    for r in sorted_rows:
        table_data.append([
            pdf_thumb(r.path),
            Paragraph(r.file, normal),
            Paragraph(f"{r.score}<br/>{r.grade}<br/>{r.keep_decision}", normal),
            Paragraph(short(r.tags, 34), normal),
            Paragraph(short(r.strengths, 82), normal),
            Paragraph(short(f"{r.weaknesses} / {r.edit_suggestion}", 110), normal),
            Paragraph(short(r.reason, 150), normal),
        ])

    table = LongTable(
        table_data,
        repeatRows=1,
        colWidths=[31 * mm, 28 * mm, 18 * mm, 31 * mm, 48 * mm, 56 * mm, 61 * mm],
    )
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eaeaea")),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#d0d0d0")),
        ("FONT", (0, 0), (-1, 0), "STSong-Light", 8),
        ("FONT", (0, 1), (-1, -1), "STSong-Light", 7),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fbfbfb")]),
    ]))
    story.append(table)
    doc.build(story)


def main() -> int:
    parser = argparse.ArgumentParser(
        formatter_class=argparse.RawDescriptionHelpFormatter,
        description="Use one fixed multimodal prompt to score JPG photos and export CSV/PDF.",
        epilog=textwrap.dedent(
            """\
            Examples:
              OPENAI_API_KEY=... ./llm_photo_review.py --photos-dir ~/Pictures/20260504
              OPENAI_API_KEY=... ./llm_photo_review.py --photos-dir ~/Pictures/20260504 --limit 30
            """
        ),
    )
    parser.add_argument("--photos-dir", default="~/Pictures/20260504")
    parser.add_argument("--pattern", default="DSCF*.JPG")
    parser.add_argument("--model", default=os.environ.get("OPENAI_MODEL", DEFAULT_MODEL))
    parser.add_argument("--base-url", default=os.environ.get("OPENAI_BASE_URL", DEFAULT_BASE_URL))
    parser.add_argument("--output-prefix", default="llm_aesthetic_review")
    parser.add_argument("--max-side", type=int, default=1280)
    parser.add_argument("--jpeg-quality", type=int, default=88)
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--timeout", type=int, default=120)
    parser.add_argument("--max-retries", type=int, default=3)
    parser.add_argument("--workers", type=int, default=1)
    parser.add_argument("--no-resume", action="store_true")
    parser.add_argument("--skip-errors", action="store_true")
    parser.add_argument("--pdf-only", action="store_true")
    args = parser.parse_args()

    photos_dir = expand_path(args.photos_dir)
    csv_path = photos_dir / f"{args.output_prefix}.csv"
    pdf_path = photos_dir / f"{args.output_prefix}.pdf"
    error_path = photos_dir / f"{args.output_prefix}.errors.csv"
    status_path = photos_dir / f"{args.output_prefix}.status.json"
    files = photo_files(photos_dir, args.pattern)
    if args.limit:
        files = files[:args.limit]

    existing = {} if args.no_resume else load_existing(csv_path)
    results = list(existing.values())

    if not args.pdf_only:
        api_key = os.environ.get("OPENAI_API_KEY")
        if not api_key:
            print("Missing OPENAI_API_KEY. Export it first, then rerun this script.", file=sys.stderr)
            print(f"Planned photos: {len(files)}", file=sys.stderr)
            print(f"CSV will be: {csv_path}", file=sys.stderr)
            print(f"PDF will be: {pdf_path}", file=sys.stderr)
            return 2
        by_file = {r.file: r for r in results}
        error_files = set() if not args.skip_errors else load_error_files(error_path)
        pending = [
            path for path in files
            if path.name not in by_file and path.name not in error_files
        ]
        skipped = len(files) - len(pending)
        if skipped:
            print(f"Resume: skip {skipped} already scored photos")
        if args.skip_errors and error_files:
            print(f"Resume: skip {len(error_files)} previously failed photos")
        write_status(status_path, {
            "total": len(files),
            "scored": len(by_file),
            "pending": len(pending),
            "errors": len(load_error_files(error_path)),
            "model": args.model,
            "base_url": args.base_url,
            "updated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        })

        def score_one(path: Path) -> PhotoResult:
            data_url = make_image_data_url(path, args.max_side, args.jpeg_quality)
            raw = call_openai(
                api_key=api_key,
                base_url=args.base_url,
                model=args.model,
                image_data_url=data_url,
                timeout=args.timeout,
                max_retries=args.max_retries,
            )
            return normalize_result(raw, path, args.model)

        completed = skipped
        worker_count = max(1, args.workers)
        if worker_count == 1:
            iterator = ((path, None) for path in pending)
            for path, _ in iterator:
                print(f"[{completed + 1}/{len(files)}] score {path.name}")
                try:
                    result = score_one(path)
                    by_file[path.name] = result
                    completed += 1
                    results = list(by_file.values())
                    write_csv(csv_path, results)
                    write_status(status_path, {
                        "total": len(files),
                        "scored": len(by_file),
                        "pending": max(0, len(files) - completed),
                        "errors": len(load_error_files(error_path)),
                        "last_file": path.name,
                        "model": args.model,
                        "base_url": args.base_url,
                        "updated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
                    })
                except Exception as exc:
                    completed += 1
                    message = str(exc)
                    print(f"[{completed}/{len(files)}] error {path.name}: {message}", file=sys.stderr)
                    append_error(error_path, path, message)
                    write_status(status_path, {
                        "total": len(files),
                        "scored": len(by_file),
                        "pending": max(0, len(files) - completed),
                        "errors": len(load_error_files(error_path)),
                        "last_error_file": path.name,
                        "model": args.model,
                        "base_url": args.base_url,
                        "updated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
                    })
        else:
            print(f"Scoring {len(pending)} photos with {worker_count} workers")
            with ThreadPoolExecutor(max_workers=worker_count) as executor:
                futures = {executor.submit(score_one, path): path for path in pending}
                for future in as_completed(futures):
                    path = futures[future]
                    completed += 1
                    try:
                        result = future.result()
                        by_file[path.name] = result
                        results = list(by_file.values())
                        write_csv(csv_path, results)
                        print(f"[{completed}/{len(files)}] ok {path.name} score={result.score}")
                        write_status(status_path, {
                            "total": len(files),
                            "scored": len(by_file),
                            "pending": max(0, len(files) - completed),
                            "errors": len(load_error_files(error_path)),
                            "last_file": path.name,
                            "model": args.model,
                            "base_url": args.base_url,
                            "updated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
                        })
                    except Exception as exc:
                        message = str(exc)
                        print(f"[{completed}/{len(files)}] error {path.name}: {message}", file=sys.stderr)
                        append_error(error_path, path, message)
                        write_status(status_path, {
                            "total": len(files),
                            "scored": len(by_file),
                            "pending": max(0, len(files) - completed),
                            "errors": len(load_error_files(error_path)),
                            "last_error_file": path.name,
                            "model": args.model,
                            "base_url": args.base_url,
                            "updated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
                        })

    results = [r for r in results if Path(r.path).exists()]
    write_csv(csv_path, results)
    write_pdf(pdf_path, results, "LLM Aesthetic Photo Review")
    print(f"Wrote CSV: {csv_path}")
    print(f"Wrote PDF: {pdf_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
