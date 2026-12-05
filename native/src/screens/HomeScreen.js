import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/T.js';
import { colors } from '../theme.js';
import * as I from '../components/Icons.js';
import CueMark from '../components/CueMark.js';
import { ScreenMasthead, SectionHead } from '../components/ui.js';
import { LiveMatchCard, FixtureMatchCard, ResultMatchCard } from '../components/MatchCards.js';
import { useContent } from '../lib/content.js';
import { upcomingFixtures, recentResults } from '../lib/selectors.js';
import { isLiveFixture } from '../lib/fixtures.js';
import { openRecord, openSearch, askCue } from '../lib/navigationRef.js';

function Link({ label, onPress }) {
  return <Pressable onPress={onPress} accessibilityRole="button" style={styles.link}><Text style={styles.linkText}>{label} →</Text></Pressable>;
}

function NewsItem({ story }) {
  return (
    <Pressable onPress={() => openRecord({ type: 'story', id: story.id })} accessibilityRole="button" style={styles.newsRow}>
      <View style={styles.newsMain}>
        <Text style={styles.newsSource}>{story.source || 'Cricket news'}</Text>
        <Text style={styles.newsTitle} numberOfLines={3}>{story.title}</Text>
      </View>
      <I.Chevron size={17} color={colors.muted} />
    </Pressable>
  );
}

export default function HomeScreen({ navigation, prefs }) {
  const { today, loadState, liveMatches, liveState, fixtures, results, stories, worldNews, followTopics } = useContent();
  const next = upcomingFixtures(fixtures, today).filter((fixture) => !isLiveFixture(fixture, liveMatches, today));
  const nextNepal = next.find((fixture) => fixture.nepal === true);
  const featured = nextNepal || next[0];
  const followedNames = [
    ...prefs.following.map((id) => followTopics.find((topic) => topic.id === id)?.name).filter(Boolean),
    ...(prefs.customFollows || []),
  ].map((name) => name.toLowerCase());
  const following = next.filter((fixture) => fixture.id !== featured?.id && followedNames.some((name) =>
    fixture.competition?.toLowerCase().includes(name) || fixture.title?.toLowerCase().includes(name),
  )).slice(0, 2);
  const shown = new Set([featured?.id, ...following.map((fixture) => fixture.id)]);
  const more = next.filter((fixture) => !shown.has(fixture.id)).slice(0, 2);
  const recaps = recentResults(results, today).slice(0, 2);
  const headlines = [...stories, ...worldNews].slice(0, 4);
  const date = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Kathmandu', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const discover = (view, filter) => navigation.navigate('DiscoverTab', { screen: 'Discover', params: { view, ...(filter ? { filter } : {}) } });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenMasthead onProfile={() => navigation.navigate('ProfileTab', { screen: 'Profile' })} />
      <View style={styles.intro}>
        <View style={{ flex: 1 }}>
          <Text style={styles.date}>{date} · NPT</Text>
          <Text style={styles.title}>Cricket today</Text>
          <Text style={styles.subtitle}>Nepal first. The rest of the game close by.</Text>
        </View>
        <Pressable onPress={() => openSearch()} accessibilityLabel="Search cricket" style={styles.search}><I.Search size={21} color={colors.text} /></Pressable>
      </View>

      <SectionHead title="Live matches" right={<Link label="All matches" onPress={() => discover('matches')} />} />
      {liveMatches.length ? liveMatches.slice(0, 3).map((match) => (
        <LiveMatchCard key={match.id} match={match} onPress={() => openRecord({ type: 'live', id: match.id })} />
      )) : (
        <View style={styles.statusPanel}>
          <View style={styles.statusDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.statusTitle}>{loadState === 'loading' ? 'Checking live scores' : liveState === 'none' ? 'No matches live right now' : 'Live coverage is unavailable'}</Text>
            <Text style={styles.statusBody}>{loadState === 'loading' ? 'Connecting to the score feed.' : liveState === 'none' ? 'See the next confirmed match below.' : 'Scores will appear after the next verified source check.'}</Text>
          </View>
        </View>
      )}

      <SectionHead title={nextNepal ? 'Next for Nepal' : 'Coming up'} right={<Link label="Schedule" onPress={() => discover('matches', nextNepal ? 'Nepal' : undefined)} />} />
      {featured ? (
        <FixtureMatchCard fixture={featured} today={today} featured onPress={() => openRecord({ type: 'fixture', id: featured.id })} />
      ) : <View style={styles.emptyPanel}><Text style={styles.statusTitle}>{loadState === 'loading' ? 'Loading the schedule' : 'No confirmed upcoming matches'}</Text><Text style={styles.statusBody}>{loadState === 'error' ? 'The schedule could not refresh. Check again shortly.' : 'New fixtures will appear when their dates are confirmed.'}</Text></View>}
      {following.length > 0 && <View>
        <SectionHead title="From your follows" right={<Link label="All matches" onPress={() => discover('matches')} />} />
        {following.map((fixture) => <FixtureMatchCard key={fixture.id} fixture={fixture} today={today} onPress={() => openRecord({ type: 'fixture', id: fixture.id })} />)}
      </View>}
      {more.length > 0 && <View>
        <SectionHead title="Also coming up" />
        {more.map((fixture) => <FixtureMatchCard key={fixture.id} fixture={fixture} today={today} onPress={() => openRecord({ type: 'fixture', id: fixture.id })} />)}
      </View>}

      {recaps.length > 0 && <View>
        <SectionHead title="Recent results" right={<Link label="Results" onPress={() => discover('matches')} />} />
        {recaps.map((result) => <ResultMatchCard key={result.id} result={result} onPress={() => openRecord({ type: 'result', id: result.id })} />)}
      </View>}

      <SectionHead title="Cricket news" right={<Link label="More news" onPress={() => discover('news')} />} />
      {headlines.length ? <View style={styles.newsList}>{headlines.map((story) => <NewsItem key={story.id} story={story} />)}</View>
        : <View style={styles.emptyPanel}><Text style={styles.statusTitle}>{loadState === 'loading' ? 'Checking the latest headlines' : 'No current headlines'}</Text><Text style={styles.statusBody}>Sourced stories will appear here as coverage arrives.</Text></View>}

      <Pressable style={styles.cueRow} onPress={() => askCue('Give me a current Nepal cricket briefing.')} accessibilityRole="button">
        <CueMark size={28} />
        <View style={{ flex: 1 }}><Text style={styles.cueTitle}>Ask Cue for the context</Text><Text style={styles.cueDesc}>Get a briefing from the matches and stories currently available.</Text></View>
        <I.Chevron size={18} color={colors.accent} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.screen },
  content: { paddingHorizontal: 18, paddingBottom: 110 },
  intro: { flexDirection: 'row', alignItems: 'center', marginTop: 21, marginBottom: 4, gap: 12 },
  date: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  title: { color: colors.text, fontSize: 29, fontWeight: '800', letterSpacing: -0.7, marginTop: 4 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  search: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 44, justifyContent: 'center', paddingLeft: 8 },
  linkText: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  statusPanel: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.hairline, padding: 18, flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.borderStrong, marginTop: 5 },
  statusTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  statusBody: { color: colors.muted, fontSize: 12.5, lineHeight: 18, marginTop: 4 },
  emptyPanel: { backgroundColor: colors.surface, borderRadius: 16, padding: 17, borderWidth: 1, borderColor: colors.hairline },
  newsList: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.hairline, overflow: 'hidden' },
  newsRow: { paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: colors.divider, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76 },
  newsMain: { flex: 1, gap: 4 },
  newsSource: { color: colors.accent, fontSize: 11, fontWeight: '700' },
  newsTitle: { color: colors.text, fontSize: 14, fontWeight: '700', lineHeight: 19 },
  cueRow: { marginTop: 25, paddingVertical: 16, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.accentTint, flexDirection: 'row', gap: 13, alignItems: 'center', minHeight: 82 },
  cueTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  cueDesc: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 3 },
});
