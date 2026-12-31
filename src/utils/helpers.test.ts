import { daysUntil, filterEvents, formatDate, formatDateRange, getCategoryLabel, getEventsByMonth, getStatusLabel, getUniqueCities, getUniqueYears, getUpcomingEvents, sortEventsByDate } from './helpers';
import { SportEvent } from '../types';

const ev = (o: Partial<SportEvent>): SportEvent => ({
  id: 'e', slug: 'e', title: 'Event', sport: 'football', category: 'international', status: 'confirmed', startDate: '2030-01-10', endDate: '2030-01-10',
  venue: 'Stadium', city: 'Jakarta', country: 'ID', description: '', imageEmoji: '⚽', tags: [], ...o,
} as SportEvent);

describe('dates', () => {
  it('formats in Indonesian', () => expect(formatDate('2030-01-10')).toMatch(/10 Januari 2030/));
  it('single-day range collapses', () => expect(formatDateRange('2030-01-10', '2030-01-10')).toBe(formatDate('2030-01-10')));
  it('same-month range shares month and year', () => expect(formatDateRange('2030-01-10', '2030-01-14')).toMatch(/^10 - 14 Januari 2030$/));
  it('cross-month range uses short dates', () => expect(formatDateRange('2030-01-30', '2030-02-02')).toMatch(/Jan.*-.*Feb/));
  it('daysUntil counts whole days, negative in the past', () => {
    const iso = (d: number) => { const x = new Date(); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    expect(daysUntil(iso(0))).toBe(0);
    expect(daysUntil(iso(3))).toBe(3);
    expect(daysUntil(iso(-2))).toBe(-2);
  });
});

describe('filterEvents', () => {
  const list = [
    ev({ id: '1', title: 'Piala Dunia', sport: 'football', city: 'Jakarta', startDate: '2030-01-10', tags: ['fifa'] }),
    ev({ id: '2', title: 'Indonesia Open', sport: 'badminton', city: 'Bali', startDate: '2031-05-01', status: 'tentative', venue: 'Istora' }),
  ];
  it('no options returns a copy of everything', () => {
    const r = filterEvents(list, {});
    expect(r).toHaveLength(2);
    expect(r).not.toBe(list);
  });
  it('filters by sport, year, status', () => {
    expect(filterEvents(list, { sport: 'badminton' }).map((e) => e.id)).toEqual(['2']);
    expect(filterEvents(list, { year: 2030 }).map((e) => e.id)).toEqual(['1']);
    expect(filterEvents(list, { status: 'tentative' }).map((e) => e.id)).toEqual(['2']);
  });
  it('search matches title, city, venue, sport and tags case-insensitively', () => {
    for (const q of ['piala', 'BALI', 'istora', 'badminton', 'FIFA']) expect(filterEvents(list, { search: q })).toHaveLength(1);
    expect(filterEvents(list, { search: '  ' })).toHaveLength(2);
    expect(filterEvents(list, { search: 'zzz' })).toHaveLength(0);
  });
  it('combines filters with AND', () => expect(filterEvents(list, { sport: 'football', year: 2031 })).toHaveLength(0));
});

describe('sorting and grouping', () => {
  const list = [ev({ id: 'b', startDate: '2030-03-01' }), ev({ id: 'a', startDate: '2030-01-01' }), ev({ id: 'c', startDate: '2030-02-01' })];
  it('sorts by start date without mutating', () => {
    expect(sortEventsByDate(list).map((e) => e.id)).toEqual(['a', 'c', 'b']);
    expect(list.map((e) => e.id)).toEqual(['b', 'a', 'c']);
  });
  it('unique years are sorted numerically', () => {
    expect(getUniqueYears([ev({ startDate: '2031-01-01' }), ev({ startDate: '2030-01-01' }), ev({ startDate: '2030-06-01' })])).toEqual([2030, 2031]);
  });
  it('unique cities are deduped and sorted', () => {
    expect(getUniqueCities([ev({ city: 'Bali' }), ev({ city: 'Aceh' }), ev({ city: 'Bali' })])).toEqual(['Aceh', 'Bali']);
  });
  it('getEventsByMonth uses a 0-based month', () => {
    expect(getEventsByMonth(list, 2030, 1).map((e) => e.id)).toEqual(['c']);
    expect(getEventsByMonth(list, 2029, 1)).toEqual([]);
  });
});

describe('getUpcomingEvents', () => {
  it('keeps today and future, drops past, sorted', () => {
    const d = (n: number) => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    const r = getUpcomingEvents([ev({ id: 'later', startDate: d(5) }), ev({ id: 'past', startDate: d(-1) }), ev({ id: 'today', startDate: d(0) })]);
    expect(r.map((e) => e.id)).toEqual(['today', 'later']);
  });
});

describe('labels', () => {
  it('status labels', () => {
    expect(getStatusLabel('confirmed')).toBe('Dikonfirmasi');
    expect(getStatusLabel('completed')).toBe('Selesai');
  });
  it('category label falls back to Lainnya', () => {
    expect(getCategoryLabel('national')).toBe('Nasional');
    expect(getCategoryLabel('unknown')).toBe('Lainnya');
  });
});
