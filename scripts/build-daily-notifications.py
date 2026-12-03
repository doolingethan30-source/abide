"""Regenerate src/content/dailyNotifications.ts from src/content/notifications/abide-notifications.json."""
import json, os, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = os.path.join(root, 'src/content/notifications/abide-notifications.json')
dst = os.path.join(root, 'src/content/dailyNotifications.ts')
d = json.load(open(src, encoding='utf-8'))
KIND = {'Encouragement': 'encouragement', 'Joke & smile': 'smile'}
q = lambda s: json.dumps(s, ensure_ascii=False)
lines = [
    '/**',
    f" * Abide's {len(d['notifications'])} daily notifications (abide-notifications.json, version {d['version']}).",
    ' * Generated: edit the JSON, then run `python3 scripts/build-daily-notifications.py`.',
    ' *',
    " * Each is picked by her current phase from Abide's own predictions (not the",
    ' * 28-day day numbers) and rotated without repeats within that phase.',
    ' */',
    "import type { DailyNotification } from '@/domain/dailyNotifications';",
    '',
    'export const DAILY_NOTIFICATIONS: DailyNotification[] = [',
]
for x in d['notifications']:
    kind = KIND[x['category']]
    ref = f", ref: {q(x['bible_ref'])}" if x.get('bible_ref') else ''
    lines.append(f"  {{ id: {q(x['id'])}, phase: {q(x['phase'])}, kind: {q(kind)}, title: {q(x['title'])}, body: {q(x['body'])}{ref} }},")
lines.append('];')
open(dst, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('wrote', len(d['notifications']), 'messages')
