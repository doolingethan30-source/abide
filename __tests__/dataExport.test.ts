import { csvCell, DELETE_OPTIONS, logsToCsv } from '../src/domain/dataExport';

describe('data export', () => {
  it('quotes commas, quotes and new lines', () => {
    expect(csvCell('a, b')).toBe('"a, b"');
    expect(csvCell('she said "peace"')).toBe('"she said ""peace"""');
    expect(csvCell('line\nbreak')).toBe('"line\nbreak"');
    expect(csvCell(null)).toBe('');
    expect(csvCell(['cramps', 'tired'])).toBe('cramps; tired');
  });

  it('never lets a spreadsheet run a formula from her notes', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell('+27 82')).toBe("'+27 82");
    expect(csvCell('-tired')).toBe("'-tired");
    expect(csvCell('@home')).toBe("'@home");
  });

  it('writes days oldest first with readable headers', () => {
    const csv = logsToCsv([
      { log_date: '2026-10-02', flow: 'light', symptoms: ['cramps'], moods: [], notes: 'Rest' },
      { log_date: '2026-10-01', flow: null, symptoms: [], moods: ['calm'], notes: null },
    ]);
    const lines = csv.replace('﻿', '').trim().split('\r\n');
    expect(lines[0]).toMatch(/^Date,Flow,Symptoms/);
    expect(lines[1].startsWith('2026-10-01')).toBe(true);
    expect(lines[2].startsWith('2026-10-02,light,cramps')).toBe(true);
  });

  it('explains every kind of partial deletion', () => {
    expect(new Set(DELETE_OPTIONS.map((o) => o.kind)).size).toBe(5);
    for (const o of DELETE_OPTIONS) expect(o.detail.length).toBeGreaterThan(20);
  });
});
