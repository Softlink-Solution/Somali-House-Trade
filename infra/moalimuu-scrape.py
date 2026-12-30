#!/usr/bin/env python3
"""Scrape moalimuufx.com course pages -> lesson list + YouTube IDs.
Writes docs/content/moalimuu-courses.json. Read-only, polite delays."""
import re, json, time, urllib.request, html, sys
from urllib.parse import urljoin

BASE = 'https://moalimuufx.com'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleScript/537.36'}

COURSES = [
    ('biginner-course', 'Forex Beginner Course'),
    ('advanced-forex-course-2', 'Advanced Forex Course'),
    ('trading-system', 'Fundamental Analysis'),
    ('the-trading-system', 'The Trading System'),
    ('risk-management-and-trade-plan', 'Risk Management And Trading Plan'),
    ('live-webinars-public-zoom-webinars-2', 'Live Webinars (Public Zoom Webinars)'),
    ('live-mentorship-webinars', 'Live Mentorship Webinars'),
]

def get(url):
    req = urllib.request.Request(url, headers=UA)
    return urllib.request.urlopen(req, timeout=40).read().decode('utf-8', 'replace')

def lesson_links(course_slug, page_html):
    """Ordered unique lesson links with titles from the course content list."""
    out, seen = [], set()
    # anchors to /courses/<slug>/lesson/<name>/
    for m in re.finditer(r'<a[^>]+href="([^"]*/courses/' + re.escape(course_slug) + r'/lesson/[^"]+)"[^>]*>(.*?)</a>', page_html, re.S):
        href = html.unescape(m.group(1))
        if href in seen:
            continue
        seen.add(href)
        title = re.sub(r'<[^>]+>', '', m.group(2))
        title = html.unescape(re.sub(r'\s+', ' ', title)).strip()
        out.append({'url': href, 'title': title})
    return out

def video_info(lesson_html):
    yt = re.search(r'youtube\.com/embed/([A-Za-z0-9_-]+)', lesson_html)
    vid = re.search(r'video_duration&quot;:&quot;(\d+)&quot;', lesson_html)
    return (yt.group(1) if yt else None, int(vid.group(1)) if vid else None)

result = {}
for slug, title in COURSES:
    page = get(f'{BASE}/courses/{slug}/')
    lessons = lesson_links(slug, page)
    print(f'{title}: {len(lessons)} lessons', flush=True)
    for i, les in enumerate(lessons):
        time.sleep(0.4)
        try:
            lh = get(les['url'])
        except Exception as e:
            les['error'] = str(e)
            continue
        yt, dur = video_info(lh)
        les['youtubeId'] = yt
        les['durationSec'] = dur
        if not yt:
            les['error'] = 'no youtube embed found'
        if (i + 1) % 10 == 0:
            print(f'  ...{i+1}/{len(lessons)}', flush=True)
    result[slug] = {'title': title, 'lessons': lessons}

with open('docs/content/moalimuu-courses.json', 'w', encoding='utf-8') as f:
    json.dump(result, f, ensure_ascii=False, indent=2)

total = sum(len(c['lessons']) for c in result.values())
missing = [(s, l['title']) for s, c in result.items() for l in c['lessons'] if not l.get('youtubeId')]
print(f'TOTAL lessons: {total}; missing youtube: {len(missing)}')
for s, t in missing[:20]:
    print('  MISSING', s, t)
