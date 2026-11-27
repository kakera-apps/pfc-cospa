"""Automated Bluesky (AT Protocol) & Threads (Meta Graph API) poster for PFCコスパランク.

Both official APIs are 100% free and run cleanly on GitHub Actions.
Reads web/src/data/foods.json directly (zero DB dependency) and posts:
  - versus (08:00 JST): 2-item protein-cost showdown + 1200x630 Pillow comparison card
  - pickup (20:00 JST): Daily high-cospa food spotlight + item detail link card

Usage:
  python pipeline/src/sns_poster.py --mode versus --platform all --dry-run
  python pipeline/src/sns_poster.py --mode pickup --platform bluesky
  python pipeline/src/sns_poster.py --mode auto --platform all
"""
from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

SITE_URL = os.environ.get("SITE_URL", "https://pfc.junkproduct.com").rstrip("/")
UA = "PfcCospaRank/0.1 (https://pfc.junkproduct.com) sns-poster"
TIMEOUT = 20

STORE_NAMES = {
    "seven-eleven": "セブン-イレブン",
    "lawson": "ローソン",
    "familymart": "ファミリーマート",
    "gyomu-super": "業務スーパー",
    "supermarket": "一般スーパー",
    "benchmark": "通販比較",
}

STORE_COLORS = {
    "seven-eleven": (5, 150, 105),
    "lawson": (2, 132, 199),
    "familymart": (13, 148, 136),
    "gyomu-super": (217, 119, 6),
    "supermarket": (79, 70, 229),
    "benchmark": (225, 29, 72),
}


def jst_today() -> datetime.date:
    return (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).date()


def load_foods() -> List[Dict[str, Any]]:
    data_path = os.path.join(
        os.path.dirname(__file__), "..", "..", "web", "src", "data", "foods.json"
    )
    with open(data_path, "r", encoding="utf-8") as f:
        raw = json.load(f)
    foods = []
    for item in raw:
        if item.get("isBenchmark"):
            continue
        protein = float(item.get("protein", 0))
        calories = float(item.get("calories", 0))
        price = int(item.get("price", 0))
        item["yenPerProtein"] = round(price / protein, 1) if protein > 0 else 999.0
        item["yenPer100Kcal"] = (
            round((price / calories) * 100, 1) if calories > 0 else 999.0
        )
        foods.append(item)
    return foods


def _day_seed(day: datetime.date, salt: str) -> int:
    digest = hashlib.sha256(f"{day.isoformat()}:{salt}".encode("utf-8")).hexdigest()
    return int(digest[:12], 16)


def pick_versus_pair(
    foods: List[Dict[str, Any]], day: datetime.date
) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    seed = _day_seed(day, "versus")
    idx_a = seed % len(foods)
    a = foods[idx_a]
    # Prefer a different store with a distinct protein cost
    others = [
        f
        for f in foods
        if f["slug"] != a["slug"]
        and f["store"] != a["store"]
        and abs(f["yenPerProtein"] - a["yenPerProtein"]) >= 0.8
    ]
    if not others:
        others = [f for f in foods if f["slug"] != a["slug"]]
    b = others[(seed // 97) % len(others)]
    return a, b


def pick_pickup_item(foods: List[Dict[str, Any]], day: datetime.date) -> Dict[str, Any]:
    seed = _day_seed(day, "pickup")
    # Pick from top 25 protein-cost foods for strong engagement
    ranked = sorted(foods, key=lambda x: x["yenPerProtein"])[:25]
    return ranked[seed % len(ranked)]


def build_versus_text(a: Dict[str, Any], b: Dict[str, Any]) -> str:
    store_a = STORE_NAMES.get(a["store"], a["store"])
    store_b = STORE_NAMES.get(b["store"], b["store"])
    return (
        "【今日のタンパク質コスパ対決】\n"
        "タンパク質1gあたり安いのはどっち？\n\n"
        f"A：{store_a}「{a['name']}」（{a['price']}円 / P {a['protein']}g）\n"
        f"B：{store_b}「{b['name']}」（{b['price']}円 / P {b['protein']}g）\n\n"
        f"正解と全40商品の最安ランキングはこちら👇\n"
        f"{SITE_URL}/\n"
        "#筋トレ飯 #コンビニダイエット #PFCコスパランク"
    )


def build_pickup_text(item: Dict[str, Any]) -> str:
    store = STORE_NAMES.get(item["store"], item["store"])
    url = f"{SITE_URL}/items/{item['slug']}/"
    return (
        f"【高コスパ食品ピックアップ】\n"
        f"{store}「{item['name']}」\n\n"
        f"・参考価格：{item['price']}円\n"
        f"・タンパク質：{item['protein']}g（1gあたり {item['yenPerProtein']}円！）\n"
        f"・カロリー：{item['calories']}kcal（100kcalあたり {item['yenPer100Kcal']}円）\n\n"
        f"{item['note']}\n\n"
        f"詳しいPFCバランスと他商品との比較👇\n"
        f"{url}\n"
        "#高タンパク #節約飯 #PFCコスパランク"
    )


def _load_font(size: int, bold: bool = False):
    from PIL import ImageFont  # type: ignore

    candidates = [
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
        if bold
        else "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "C:/Windows/Fonts/meiryob.ttc" if bold else "C:/Windows/Fonts/meiryo.ttc",
        "C:/Windows/Fonts/msgothic.ttc",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def _wrap_text(text: str, max_chars: int) -> List[str]:
    lines: List[str] = []
    buf = ""
    for ch in text:
        buf += ch
        if len(buf) >= max_chars:
            lines.append(buf)
            buf = ""
    if buf:
        lines.append(buf)
    return lines[:3]


def generate_vs_image(
    a: Dict[str, Any], b: Dict[str, Any], out_path: str
) -> Optional[str]:
    try:
        from PIL import Image, ImageDraw  # type: ignore
    except Exception as e:
        print("  [image] Pillow unavailable, skipping image:", e)
        return None

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), (248, 250, 252))
    draw = ImageDraw.Draw(img)

    # Top header bar
    draw.rectangle([(0, 0), (W, 96)], fill=(5, 150, 105))
    f_header = _load_font(36, bold=True)
    f_sub = _load_font(22, bold=False)
    f_badge = _load_font(24, bold=True)
    f_name = _load_font(30, bold=True)
    f_stat = _load_font(26, bold=True)
    f_big = _load_font(44, bold=True)

    draw.text((44, 24), "タンパク質1gあたり安いのはどっち？", fill=(255, 255, 255), font=f_header)
    draw.text((920, 34), "PFCコスパランク", fill=(209, 250, 229), font=f_sub)

    def draw_card(x0: int, label: str, item: Dict[str, Any]) -> None:
        card_w = 510
        y0, y1 = 130, 560
        draw.rounded_rectangle(
            [(x0, y0), (x0 + card_w, y1)],
            radius=24,
            fill=(255, 255, 255),
            outline=(203, 213, 225),
            width=3,
        )
        badge_color = STORE_COLORS.get(item["store"], (15, 23, 42))
        store_label = STORE_NAMES.get(item["store"], item["store"])
        draw.rounded_rectangle(
            [(x0 + 28, y0 + 28), (x0 + 280, y0 + 72)],
            radius=12,
            fill=badge_color,
        )
        draw.text(
            (x0 + 44, y0 + 36),
            f"{label}  {store_label}",
            fill=(255, 255, 255),
            font=f_badge,
        )

        # Product name wrapped
        name_lines = _wrap_text(item["name"], 14)
        ny = y0 + 100
        for line in name_lines:
            draw.text((x0 + 28, ny), line, fill=(15, 23, 42), font=f_name)
            ny += 42

        # Price & Protein box
        draw.rounded_rectangle(
            [(x0 + 28, y0 + 245), (x0 + card_w - 28, y0 + 335)],
            radius=16,
            fill=(241, 245, 249),
        )
        draw.text(
            (x0 + 48, y0 + 260),
            f"参考価格 {item['price']}円  /  {item['calories']}kcal",
            fill=(51, 65, 85),
            font=f_sub,
        )
        draw.text(
            (x0 + 48, y0 + 294),
            f"タンパク質 {item['protein']}g  (脂質 {item['fat']}g)",
            fill=(5, 150, 105),
            font=f_stat,
        )

        # Mystery cost line
        draw.text(
            (x0 + 48, y0 + 358),
            "1gあたり ??? 円",
            fill=(225, 29, 72),
            font=f_big,
        )

    draw_card(44, "A", a)
    draw_card(646, "B", b)

    # Center VS badge
    cx, cy, r = W // 2, 345, 48
    draw.ellipse([(cx - r, cy - r), (cx + r, cy + r)], fill=(15, 23, 42))
    draw.text((cx - 32, cy - 26), "VS", fill=(255, 255, 255), font=f_big)

    # Footer
    draw.text(
        (44, 582),
        f"正解と全40商品ランキング → {SITE_URL}",
        fill=(100, 116, 139),
        font=f_sub,
    )

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    img.save(out_path, "PNG")
    return out_path


def _http_json(
    url: str,
    method: str = "GET",
    headers: Optional[Dict[str, str]] = None,
    json_body: Optional[Dict[str, Any]] = None,
    form_body: Optional[Dict[str, Any]] = None,
    raw_body: Optional[bytes] = None,
) -> Dict[str, Any]:
    hdrs = {"User-Agent": UA}
    if headers:
        hdrs.update(headers)
    data = None
    if json_body is not None:
        data = json.dumps(json_body).encode("utf-8")
        hdrs.setdefault("Content-Type", "application/json")
    elif form_body is not None:
        data = urllib.parse.urlencode(form_body).encode("utf-8")
        hdrs.setdefault("Content-Type", "application/x-www-form-urlencoded")
    elif raw_body is not None:
        data = raw_body
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = ""
        try:
            body = e.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        raise RuntimeError(f"HTTP {e.code} {e.reason}: {body}") from e


def _bluesky_facets(text: str) -> List[Dict[str, Any]]:
    facets: List[Dict[str, Any]] = []
    for m in re.finditer(r"https?://[^\s]+", text):
        start = len(text[: m.start()].encode("utf-8"))
        end = len(text[: m.end()].encode("utf-8"))
        facets.append(
            {
                "index": {"byteStart": start, "byteEnd": end},
                "features": [
                    {"$type": "app.bsky.richtext.facet#link", "uri": m.group(0)}
                ],
            }
        )
    for m in re.finditer(r"#([^\s#]+)", text):
        start = len(text[: m.start()].encode("utf-8"))
        end = len(text[: m.end()].encode("utf-8"))
        facets.append(
            {
                "index": {"byteStart": start, "byteEnd": end},
                "features": [
                    {"$type": "app.bsky.richtext.facet#tag", "tag": m.group(1)}
                ],
            }
        )
    return facets


def post_to_bluesky(
    text: str,
    image_path: Optional[str] = None,
    link_card: Optional[Dict[str, str]] = None,
) -> str:
    handle = os.environ.get("BLUESKY_HANDLE", "").strip().lstrip("@")
    password = os.environ.get("BLUESKY_APP_PASSWORD", "").strip()
    if not handle or not password:
        raise RuntimeError("BLUESKY_HANDLE / BLUESKY_APP_PASSWORD が未設定です。")

    session = _http_json(
        "https://bsky.social/xrpc/com.atproto.server.createSession",
        method="POST",
        json_body={"identifier": handle, "password": password},
    )
    did = session["did"]
    jwt = session["accessJwt"]
    auth_hdr = {"Authorization": "Bearer " + jwt}

    embed: Optional[Dict[str, Any]] = None
    if image_path and os.path.exists(image_path):
        with open(image_path, "rb") as f:
            blob_resp = _http_json(
                "https://bsky.social/xrpc/com.atproto.repo.uploadBlob",
                method="POST",
                headers={**auth_hdr, "Content-Type": "image/png"},
                raw_body=f.read(),
            )
        embed = {
            "$type": "app.bsky.embed.images",
            "images": [
                {
                    "alt": "PFCコスパランク 今日のタンパク質コスパ対決",
                    "image": blob_resp["blob"],
                }
            ],
        }
    elif link_card:
        embed = {
            "$type": "app.bsky.embed.external",
            "external": {
                "uri": link_card["uri"],
                "title": link_card["title"],
                "description": link_card["description"],
            },
        }

    now_iso = datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
    record: Dict[str, Any] = {
        "$type": "app.bsky.feed.post",
        "text": text,
        "createdAt": now_iso,
        "langs": ["ja"],
    }
    facets = _bluesky_facets(text)
    if facets:
        record["facets"] = facets
    if embed:
        record["embed"] = embed

    res = _http_json(
        "https://bsky.social/xrpc/com.atproto.repo.createRecord",
        method="POST",
        headers=auth_hdr,
        json_body={
            "repo": did,
            "collection": "app.bsky.feed.post",
            "record": record,
        },
    )
    rkey = res["uri"].rsplit("/", 1)[-1]
    return f"https://bsky.app/profile/{handle}/post/{rkey}"


def post_to_threads(text: str, link_url: Optional[str] = None) -> str:
    token = os.environ.get("THREADS_ACCESS_TOKEN", "").strip()
    if not token:
        raise RuntimeError("THREADS_ACCESS_TOKEN が未設定です。")

    me = _http_json(
        "https://graph.threads.net/v1.0/me?fields=id,username&access_token="
        + urllib.parse.quote(token, safe="")
    )
    uid = str(me["id"])
    print(f"  [threads] authenticated as @{me.get('username', '?')} (id={uid})")

    base_payload: Dict[str, Any] = {
        "media_type": "TEXT",
        "text": text,
        "access_token": token,
    }
    endpoint = f"https://graph.threads.net/v1.0/{uid}/threads"
    if link_url:
        try:
            created = _http_json(
                endpoint,
                method="POST",
                form_body={**base_payload, "link_attachment": link_url},
            )
        except Exception as e:
            print("  [threads] link_attachment failed, retrying plain text:", e)
            created = _http_json(endpoint, method="POST", form_body=base_payload)
    else:
        created = _http_json(endpoint, method="POST", form_body=base_payload)
    creation_id = created["id"]

    time.sleep(3)

    published = _http_json(
        f"https://graph.threads.net/v1.0/{uid}/threads_publish",
        method="POST",
        form_body={"creation_id": creation_id, "access_token": token},
    )
    return f"https://www.threads.net/t/{published['id']}"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["versus", "pickup", "auto"], default="auto")
    ap.add_argument(
        "--platform", choices=["all", "bluesky", "threads"], default="all"
    )
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    mode = args.mode
    if mode == "auto":
        jst_hour = (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).hour
        mode = "versus" if jst_hour < 15 else "pickup"

    foods = load_foods()
    if len(foods) < 2:
        sys.exit("foods.json has fewer than 2 non-benchmark items.")

    today = jst_today()
    image_path: Optional[str] = None
    link_url = SITE_URL + "/"
    link_card: Optional[Dict[str, str]] = None

    if mode == "versus":
        a, b = pick_versus_pair(foods, today)
        text = build_versus_text(a, b)
        image_path = generate_vs_image(
            a, b, os.path.join(os.path.dirname(__file__), "..", "preview_vs.png")
        )
        link_card = {
            "uri": link_url,
            "title": "PFCコスパランク｜コンビニ・スーパー高タンパク最安ランキング",
            "description": f"{a['name']} vs {b['name']} — タンパク質1g単価が安いのはどっち？",
        }
    else:
        item = pick_pickup_item(foods, today)
        text = build_pickup_text(item)
        link_url = f"{SITE_URL}/items/{item['slug']}/"
        link_card = {
            "uri": link_url,
            "title": f"{item['name']}のタンパク質1g単価は{item['yenPerProtein']}円",
            "description": item["note"][:140],
        }

    print(f"=== SNS POST ({mode} / {args.platform}) ===")
    print(text)
    print("link:", link_url, "| image:", image_path or "link card")

    if args.dry_run:
        print("(dry-run: not posted)")
        return

    targets = ["bluesky", "threads"] if args.platform == "all" else [args.platform]
    errors = []

    if "bluesky" in targets:
        if os.environ.get("BLUESKY_HANDLE") and os.environ.get("BLUESKY_APP_PASSWORD"):
            try:
                url = post_to_bluesky(text, image_path=image_path, link_card=link_card)
                print("[bluesky] Posted:", url)
            except Exception as e:
                print("[bluesky] ERROR:", e)
                errors.append(f"bluesky: {e}")
        else:
            print("[bluesky] Skipped (BLUESKY_HANDLE / BLUESKY_APP_PASSWORD not set)")

    if "threads" in targets:
        if os.environ.get("THREADS_ACCESS_TOKEN"):
            try:
                url = post_to_threads(text, link_url=link_url)
                print("[threads] Posted:", url)
            except Exception as e:
                print("[threads] ERROR:", e)
                errors.append(f"threads: {e}")
        else:
            print("[threads] Skipped (THREADS_ACCESS_TOKEN not set)")

    if errors:
        sys.exit("One or more platforms failed: " + "; ".join(errors))


if __name__ == "__main__":
    main()
