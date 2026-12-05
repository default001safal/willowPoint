import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/T.js';
import { colors } from '../theme.js';
import * as I from '../components/Icons.js';
import { ScreenMasthead, SectionHead, parts } from '../components/ui.js';
import { LiveMatchCard, FixtureMatchCard, ResultMatchCard } from '../components/MatchCards.js';
import { useContent } from '../lib/content.js';
import { isLiveFixture } from '../lib/fixtures.js';
import { currentEvents, recentResults, upcomingFixtures } from '../lib/selectors.js';
import { kickoffUTC } from '../lib/statcard.js';
import { openRecord, openSearch } from '../lib/navigationRef.js';

const VIEWS = [{ id: 'matches', label: 'Matches' }, { id: 'news', label: 'News' }, { id: 'events', label: 'Series' }];
const hasNepal = (record) => record.nepal === true || [record.batting?.name, record.bowling?.name, ...(record.lines || []).map((line) => line.team)].some((team) => /\bnepal\b/i.test(team || ''));
const accepts = (record, filter) => filter === 'All' || (filter === 'Nepal' ? hasNepal(record) : record.competition === filter);

function Empty({ title, detail }) {
  return <View style={styles.empty}><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyDetail}>{detail}</Text></View>;
}

function Matches({ filter }) {
  const { today, loadState, liveMatches, liveState, fixtures, results } = useContent();
  const live = liveMatches.filter((record) => accepts(record, filter));
  const scheduled = fixtures.filter((fixture) => accepts(fixture, filter) && fixture.date === today && !isLiveFixture(fixture, liveMatches, today));
  const todayFixtures = scheduled.filter((fixture) => (kickoffUTC(fixture.date, fixture.time) ?? Infinity) > Date.now());
  const awaiting = scheduled.filter((fixture) => (kickoffUTC(fixture.date, fixture.time) ?? Infinity) <= Date.now());
  const upcoming = upcomingFixtures(fixtures, today).filter((fixture) => fixture.date > today && accepts(fixture, filter)).slice(0, 40);
  const done = recentResults(results, today).filter((record) => accepts(record, filter)).slice(0, 20);
  const grouped = Object.groupBy ? Object.groupBy(upcoming, (fixture) => fixture.date) : upcoming.reduce((acc, fixture) => { (acc[fixture.date] ||= []).push(fixture); return acc; }, {});
  return <View>
    <SectionHead title="Live" right={<Text style={styles.count}>{live.length ? `${live.length} active` : 'Current coverage'}</Text>} />
    {live.length ? live.map((match) => <LiveMatchCard key={match.id} match={match} onPress={() => openRecord({ type: 'live', id: match.id })} />)
      : <Empty title={loadState === 'loading' ? 'Checking the score feed' : liveState === 'none' || liveState === 'live' ? `No ${filter === 'All' ? '' : `${filter} `}matches live right now` : 'Live scores unavailable'} detail={liveState === 'none' || liveState === 'live' ? 'Confirmed fixtures are listed below.' : 'We show scores only after a fresh source check.'} />}

    {(todayFixtures.length > 0 || awaiting.length > 0) && <View>
      <SectionHead title="Today" />
      {todayFixtures.map((fixture) => <FixtureMatchCard key={fixture.id} fixture={fixture} today={today} onPress={() => openRecord({ type: 'fixture', id: fixture.id })} />)}
      {awaiting.map((fixture) => <FixtureMatchCard key={fixture.id} fixture={fixture} today={today} awaiting onPress={() => openRecord({ type: 'fixture', id: fixture.id })} />)}
    </View>}

    <SectionHead title="Upcoming" />
    {upcoming.length ? Object.entries(grouped).map(([day, games]) => <View key={day}>
      <Text style={styles.day}>{parts(day).day}, {parts(day).date} {parts(day).month}</Text>
      {games.map((fixture) => <FixtureMatchCard key={fixture.id} fixture={fixture} today={today} onPress={() => openRecord({ type: 'fixture', id: fixture.id })} />)}
    </View>) : <Empty title={loadState === 'loading' ? 'Loading fixtures' : `No upcoming ${filter === 'All' ? '' : `${filter} `}fixtures`} detail={loadState === 'error' ? 'The schedule could not refresh. Try again shortly.' : 'New dates appear when they are confirmed.'} />}

    {done.length > 0 && <View><SectionHead title="Recent results" />{done.map((result) => <ResultMatchCard key={result.id} result={result} onPress={() => openRecord({ type: 'result', id: result.id })} />)}</View>}
    <Text style={styles.note}>Match times are shown in Nepal time (NPT).</Text>
  </View>;
}

function News() {
  const { stories, worldNews, loadState } = useContent();
  const groups = [{ title: 'Nepal cricket', items: stories }, { title: 'Around the game', items: worldNews }];
  if (!stories.length && !worldNews.length) return <Empty title={loadState === 'loading' ? 'Checking the latest stories' : 'No current stories'} detail="Headlines appear here with their original source when coverage is available." />;
  return groups.map(({ title, items }) => items.length ? <View key={title}>
    <SectionHead title={title} />
    <View style={styles.newsList}>{items.slice(0, 30).map((story) => <Pressable key={story.id} style={styles.newsRow} onPress={() => openRecord({ type: 'story', id: story.id })} accessibilityRole="button">
      <Text style={styles.source}>{story.source || 'Cricket news'}{story.date ? ` · ${story.date}` : ''}</Text>
      <Text style={styles.headline}>{story.title}</Text>
      {story.blurb ? <Text style={styles.summary} numberOfLines={2}>{story.blurb}</Text> : null}
      <Text style={styles.read}>Read at source →</Text>
    </Pressable>)}</View>
  </View> : null);
}

function Series() {
  const { today, events, fixtures, loadState } = useContent();
  const current = currentEvents(events, today).sort((a, b) => a.start.localeCompare(b.start));
  if (!current.length) return <Empty title={loadState === 'loading' ? 'Checking current series' : 'No current or upcoming series'} detail="Verified competitions will appear here as their dates become available." />;
  return <View><SectionHead title="Current & upcoming" />{current.map((event) => {
    const count = fixtures.filter((fixture) => fixture.event === event.id || (event.eventKey && fixture.eventKey === event.eventKey)).length;
    return <Pressable key={event.id} style={styles.seriesRow} onPress={() => openRecord({ type: 'event', id: event.id })} accessibilityRole="button">
      <View style={{ flex: 1 }}><Text style={styles.seriesTitle}>{event.title}</Text><Text style={styles.seriesMeta}>{parts(event.start).date} {parts(event.start).month} – {parts(event.end).date} {parts(event.end).month}{count ? ` · ${count} listed ${count === 1 ? 'match' : 'matches'}` : ''}</Text></View>
      <I.Chevron size={18} color={colors.accent} />
    </Pressable>;
  })}</View>;
}

export default function DiscoverScreen({ route, navigation }) {
  const { competitions } = useContent();
  const [view, setView] = useState('matches');
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Nepal', ...competitions.filter((name) => name !== 'Nepal')];
  useEffect(() => {
    if (route.params?.view && VIEWS.some((item) => item.id === route.params.view)) setView(route.params.view);
    if (route.params?.filter) setFilter(route.params.filter);
  }, [route.params?.view, route.params?.filter]);
  useEffect(() => {
    if (filter !== 'All' && !filters.includes(filter)) setFilter('All');
  }, [filter, filters.join('|')]);

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <ScreenMasthead onProfile={() => navigation.navigate('ProfileTab', { screen: 'Profile' })} />
    <View style={styles.head}><View style={{ flex: 1 }}><Text style={styles.title}>Match centre</Text><Text style={styles.sub}>Scores, schedule, stories and series.</Text></View>
      <Pressable onPress={() => openSearch()} accessibilityLabel="Search cricket" style={styles.search}><I.Search size={21} color={colors.text} /></Pressable></View>
    <View style={styles.tabs}>{VIEWS.map((item) => <Pressable key={item.id} onPress={() => setView(item.id)} accessibilityRole="tab" accessibilityState={{ selected: view === item.id }} style={[styles.tab, view === item.id && styles.tabOn]}><Text style={[styles.tabText, view === item.id && styles.tabTextOn]}>{item.label}</Text></Pressable>)}</View>
    {view === 'matches' && <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{filters.map((item) => <Pressable key={item} onPress={() => setFilter(item)} accessibilityRole="button" accessibilityState={{ selected: filter === item }} style={[styles.filter, filter === item && styles.filterOn]}><Text style={[styles.filterText, filter === item && styles.filterTextOn]}>{item}</Text></Pressable>)}</ScrollView>
      <Matches filter={filter} />
    </View>}
    {view === 'news' && <News />}
    {view === 'events' && <Series />}
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.screen },
  content: { paddingHorizontal: 18, paddingBottom: 110 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22, marginBottom: 20 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  sub: { color: colors.muted, fontSize: 13, marginTop: 3 },
  search: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, gap: 24 },
  tab: { minHeight: 48, justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: colors.accent },
  tabText: { color: colors.muted, fontSize: 14, fontWeight: '700' },
  tabTextOn: { color: colors.text },
  filters: { gap: 8, paddingVertical: 18 },
  filter: { minHeight: 42, paddingHorizontal: 16, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center' },
  filterOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  filterText: { color: colors.text2, fontSize: 12.5, fontWeight: '700' },
  filterTextOn: { color: colors.onAccent },
  count: { color: colors.muted, fontSize: 11.5 },
  empty: { padding: 18, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hairline },
  emptyTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  emptyDetail: { color: colors.muted, fontSize: 12.5, lineHeight: 18, marginTop: 5 },
  day: { color: colors.muted, fontSize: 12, fontWeight: '700', marginTop: 8, marginBottom: 8 },
  note: { color: colors.muted, fontSize: 11, marginTop: 16 },
  newsList: { borderWidth: 1, borderColor: colors.hairline, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.surface },
  newsRow: { paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.divider, gap: 6, minHeight: 92 },
  source: { color: colors.accent, fontSize: 11, fontWeight: '700' },
  headline: { color: colors.text, fontSize: 15, fontWeight: '700', lineHeight: 20 },
  summary: { color: colors.muted, fontSize: 12.5, lineHeight: 18 },
  read: { color: colors.accent, fontSize: 11.5, fontWeight: '700', marginTop: 2 },
  seriesRow: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.hairline, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, minHeight: 86 },
  seriesTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  seriesMeta: { color: colors.muted, fontSize: 12, marginTop: 6 },
});
