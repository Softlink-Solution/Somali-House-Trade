#!/usr/bin/env python3
"""Parse durations from course page HTML and merge into moalimuu-courses.json."""
import re, json, html, urllib.request, io, sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
BASE = 'https://moalimuufx.com'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleScript/537.36'}

COURSES = [
    'biginner-course', 'advanced-forex-course-2', 'trading-system',
    'the-trading-system', 'risk-management-and-trade-plan',
    'live-webinars-public-zoom-webinars-2', 'live-mentorship-webinars',
]

def get(url):
    req = urllib.request.Request(url, headers=UA)
    return urllib.request.urlopen(req, timeout=40).read().decode('utf-8', 'replace')

def parse_duration(text):
    """'2:55:34' or '11:42' or '00:00' -> seconds"""
    parts = text.strip().split(':')
    try:
        nums = [int(p) for p in parts]
    except ValueError:
        return None
    if len(nums) == 3: return nums[0]*3600 + nums[1]*60 + nums[2]
    if len(nums) == 2: return nums[0]*60 + nums[1]
    return None

data = json.load(open('docs/content/moalimuu-courses.json', encoding='utf-8'))
for slug in COURSES:
    page = get(f'{BASE}/courses/{slug}/')
    # each lesson <li> block: capture href, title, duration span
    blocks = re.findall(
        r'<li class="tutor-course-content-list-item">(.*?)</li>', page, re.S)
    parsed = []
    for b in blocks:
        am = re.search(r'href="([^"]*/lesson/[^"]+)"[^>]*>\s*(.*?)\s*</a>', b, re.S)
        dm = re.search(r'course-content-list-item-duration[^>]*>\s*([^<]+?)\s*<', b)
        if not am:
            continue
        title = html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', am.group(2)))).strip()
        dur_text = html.unescape(dm.group(1)).strip() if dm else ''
        parsed.append({'url': html.unescape(am.group(1)), 'title': title,
                       'durationText': dur_text, 'durationSec': parse_duration(dur_text)})
    c = data[slug]
    # match parsed entries to lessons by URL order (same order expected)
    by_url = {l['url']: l for l in c['lessons']}
    for p in parsed:
        les = by_url.get(p['url'])
        if les is None:
            # url may differ by trailing slash/encoding; try normalized
            for l in c['lessons']:
                if l['url'].rstrip('/') == p['url'].rstrip('/'):
                    les = l; break
        if les:
            les['durationText'] = p['durationText']
            if les.get('durationSec') is None and p['durationSec'] is not None:
                les['durationSec'] = p['durationSec']
    print(slug, len(parsed), 'blocks,', len(c['lessons']), 'lessons')

json.dump(data, open('docs/content/moalimuu-courses.json', 'w', encoding='utf-8'),
          ensure_ascii=False, indent=2)
# report durations still missing
for s, c in data.items():
    miss = [l['title'] for l in c['lessons'] if not l.get('durationSec')]
    print(s, 'missing duration:', len(miss), miss[:3])
