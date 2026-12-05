#!/usr/bin/env python3
"""BodhaTimes pilot publisher: official RSS sources -> original summaries in 3 languages."""
import datetime as dt
import email.utils
import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "content" / "pending"
FEEDS = [
    ("PIB India — Press Releases", "https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1"),
    ("PIB India — Press Releases (alternate)", "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3"),
    ("RBI — Press Releases", "https://rbi.org.in/pressreleases_rss.xml"),
    ("SEBI — Press Releases and Regulatory Updates", "https://www.sebi.gov.in/sebirss.xml"),
    ("Income Tax Department — Press Releases", "https://wm.incometaxindia.gov.in/press-release-rss-feed/-/asset_publisher/bxhj/rss"),
    # Agency headline discovery via Google News RSS; not licensed agency wire feeds.
    ("PTI — headline discovery via Google News", "https://news.google.com/rss/search?q=site%3Aptinews.com&hl=en-IN&gl=IN&ceid=IN%3Aen"),
    ("ANI — headline discovery via Google News", "https://news.google.com/rss/search?q=site%3Aaninews.in&hl=en-IN&gl=IN&ceid=IN%3Aen"),
    ("IANS — headline discovery via Google News", "https://news.google.com/rss/search?q=site%3Aians.in&hl=en-IN&gl=IN&ceid=IN%3Aen"),
    ("UNI — headline discovery via Google News", "https://news.google.com/rss/search?q=site%3Auniindia.com&hl=en-IN&gl=IN&ceid=IN%3Aen"),
    ("Hindusthan Samachar — headline discovery via Google News", "https://news.google.com/rss/search?q=site%3Ahindusthansamachar.in&hl=en-IN&gl=IN&ceid=IN%3Aen"),
]
MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
MAX_ITEMS_PER_RUN = 3
MAX_AGE_DAYS = 3
USER_AGENT = "Mozilla/5.0 (compatible; BodhaTimesPilot/1.0; +https://bodhatimes1.github.io/Bodha-Times-/)"
RISK_TERMS = [
    "election", "polling", "vote", "political party", "communal", "religion",
    "caste", "riot", "terror", "attack", "war", "missile", "casualt", "death",
    "murder", "rape", "sexual assault", "arrest", "criminal", "court", "supreme court",
    "high court", "verdict", "judgment", "judgement", "investigation", "accused",
    "allegation", "health advisory", "disease outbreak", "epidemic", "pandemic",
    "medicine", "drug approval", "stock market", "share price", "investment advice",
    "bank failure", "disaster", "cyclone", "flood", "earthquake", "fire", "missing",
]

class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript", "svg", "header", "footer", "nav"):
            self.skip += 1
    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript", "svg", "header", "footer", "nav") and self.skip:
            self.skip -= 1
        if tag in ("p", "div", "br", "h1", "h2", "h3", "li"):
            self.parts.append("\n")
    def handle_data(self, data):
        if not self.skip:
            value = re.sub(r"\s+", " ", data).strip()
            if value:
                self.parts.append(value)

def fetch(url, timeout=25):
    req = urllib.request.Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "application/rss+xml, application/xml, text/xml, */*",
        "Accept-Language": "en-US,en;q=0.9",
        "Cache-Control": "no-cache",
    })
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read()

def parse_date(value):
    if not value:
        return None
    try:
        parsed = email.utils.parsedate_to_datetime(value)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=dt.timezone.utc)
        return parsed.astimezone(dt.timezone.utc)
    except Exception:
        return None

def read_feed(name, url):
    root = ET.fromstring(fetch(url))
    items = []
    for item in root.findall(".//item"):
        def val(tag):
            node = item.find(tag)
            return (node.text or "").strip() if node is not None else ""
        title, link = val("title"), val("link")
        encoded = item.find("{http://purl.org/rss/1.0/modules/content/}encoded")
        raw_desc = (encoded.text or "") if encoded is not None and encoded.text else val("description")
        desc = html.unescape(re.sub(r"<[^>]+>", " ", raw_desc))
        desc = re.sub(r"\s+", " ", desc).strip()
        guid = val("guid") or link or title
        pubdate = parse_date(val("pubDate"))
        if not title or not link:
            continue
        if pubdate and (dt.datetime.now(dt.timezone.utc) - pubdate).days > MAX_AGE_DAYS:
            continue
        items.append({"feed": name, "title": title, "link": link, "description": desc[:4000], "guid": guid, "published": pubdate.isoformat() if pubdate else ""})
    return items

def source_page(url):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html,*/*"})
    with urllib.request.urlopen(req, timeout=25) as response:
        final_url = response.geturl()
        raw = response.read().decode("utf-8", errors="replace")
    parser = TextExtractor()
    parser.feed(raw)
    text = re.sub(r"\n+", "\n", " ".join(parser.parts))
    return final_url, text[:14000]

def call_gemini(source_title, source_description, source_body, source_url, source_name):
    prompt = f"""
You are the careful multilingual editorial assistant for BodhaTimes, an Indian pilot news and knowledge website.
The material below is from an official Indian public institution source.
Write an original, concise factual summary, not a rewrite or translation of the source wording.
Use ONLY facts explicitly supported by the supplied material. Do not add background facts, predictions, opinions, quotes, names, dates or numbers.
If the source is too thin, contradictory, promotional without verifiable specifics, or unclear, return {{"skip": true, "reason": "insufficient source detail"}}.
Do not treat the source's claims as independently verified; attribute them to the relevant institution where appropriate.
Do not use inflammatory language or claim independent verification.
Return JSON only with this exact structure:
{{
 "skip": false,
 "category": "India|World|Kerala|Technology|Business|Explainers",
 "en": {{"title":"...", "excerpt":"...", "body":["paragraph 1","paragraph 2","paragraph 3"]}},
 "ml": {{"title":"...", "excerpt":"...", "body":["...","...","..."]}},
 "hi": {{"title":"...", "excerpt":"...", "body":["...","...","..."]}}
}}
All three language versions must carry the same facts and caveats. Malayalam must be natural Malayalam; Hindi must be natural Hindi. Titles should be informative, not sensational. Excerpts max 35 words. Each body should have 3-5 short paragraphs, around 180-300 words total. No markdown links, no invented quotes. If this release is about a sensitive/high-risk issue, return skip=true.
SOURCE INSTITUTION: {source_name}
SOURCE TITLE: {source_title}
RSS DESCRIPTION: {source_description}
OFFICIAL SOURCE PAGE TEXT: {source_body}
SOURCE URL: {source_url}
"""
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2}
    }
    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={urllib.parse.quote(API_KEY)}"
    req = urllib.request.Request(endpoint, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=90) as response:
        data = json.loads(response.read().decode())
    text = data["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)

def safe_slug(value):
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug[:65] or "story"

def yaml_quote(value):
    return json.dumps(str(value), ensure_ascii=False)

def already_seen(identifier):
    return (OUT / f"{identifier}-en.md").exists() or (ROOT / "content" / "articles" / f"{identifier}-en.md").exists()

def write_story(identifier, language, story, category, source_url, source_name, date):
    title = str(story.get("title", "")).strip()
    excerpt = str(story.get("excerpt", "")).strip()
    paragraphs = story.get("body", [])
    if not title or not excerpt or not isinstance(paragraphs, list) or len(paragraphs) < 2:
        raise ValueError("Incomplete AI output")
    paragraphs = [re.sub(r"\s+", " ", str(p)).strip() for p in paragraphs if str(p).strip()]
    if len(paragraphs) < 2:
        raise ValueError("Not enough body paragraphs")
    filename = f"{identifier}-{language}.md"
    front = [
        "---",
        f"title: {yaml_quote(title)}",
        f"excerpt: {yaml_quote(excerpt)}",
        f"date: {yaml_quote(date)}",
        'published: "false"',
        f"language: {language}",
        f"category: {category}",
        'author: "BodhaTimes Editorial Desk"',
        f"source_url: {yaml_quote(source_url)}",
        f"source_name: {yaml_quote(source_name)}",
        "---",
        "",
    ]
    body = "\n\n".join(paragraphs)
    (OUT / filename).write_text("\n".join(front) + body + "\n", encoding="utf-8")

def main():
    if not API_KEY:
        print("Publishing is paused: GEMINI_API_KEY is not configured. Add it as a GitHub Actions repository secret to activate it.")
        return 0
    OUT.mkdir(parents=True, exist_ok=True)
    candidates = []
    for name, url in FEEDS:
        try:
            candidates.extend(read_feed(name, url))
            print(f"Feed loaded: {name}")
        except Exception as exc:
            print(f"Feed unavailable: {name}: {exc}")
    # Prefer the newest items first; use GUID only as a stable tie-breaker.
    candidates.sort(key=lambda x: (x.get("published", ""), x.get("guid", "")), reverse=True)
    published = 0
    for item in candidates:
        if published >= MAX_ITEMS_PER_RUN:
            break
        raw_id = hashlib.sha256(item["guid"].encode()).hexdigest()[:12]
        if already_seen(raw_id):
            continue
        risk_text = (item["title"] + " " + item["description"]).lower()
        if any(term in risk_text for term in RISK_TERMS):
            print("Skipped sensitive feed item:", item["title"])
            continue
        try:
            source_url = item["link"]
            try:
                source_url, body = source_page(item["link"])
            except Exception as page_exc:
                print("Source page unavailable; falling back to RSS summary:", item["title"], repr(page_exc))
                body = item["description"]
            if len(body.strip()) < 120:
                print("Skipped: source page and RSS summary too short:", item["title"])
                continue
            result = call_gemini(item["title"], item["description"], body, source_url, item["feed"])
            if result.get("skip") is True:
                print("AI safety skip:", item["title"], result.get("reason", ""))
                continue
            category = result.get("category", "India")
            if category not in {"India", "World", "Kerala", "Technology", "Business", "Explainers"}:
                category = "India"
            source_date = item.get("published", "")
            date = source_date[:10] if source_date else dt.datetime.now(dt.timezone.utc).date().isoformat()
            for lang in ("en", "ml", "hi"):
                write_story(raw_id, lang, result.get(lang, {}), category, item["link"], item["feed"], date)
            published += 1
            print("Prepared pending multilingual story for editorial approval:", item["title"])
            time.sleep(2)
        except Exception as exc:
            print("Skipped item due to processing error:", item["title"], repr(exc))
            for lang in ("en", "ml", "hi"):
                path = OUT / f"{raw_id}-{lang}.md"
                if path.exists():
                    path.unlink()
    print(f"Finished. New pending stories prepared for approval: {published}")
    return 0

if __name__ == "__main__":
    sys.exit(main())