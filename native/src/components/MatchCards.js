import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Text from './T.js';
import { TeamMark, MarkPair } from './TeamMark.js';
import { colors, radius } from '../theme.js';
import { parts, relativeDay } from './ui.js';
import { resultTitle } from '../lib/selectors.js';

const clean = (value) => value === undefined || value === null || value === '' ? '—' : String(value);

function Meta({ competition, trailing }) {
  return (
    <View style={styles.meta}>
      <Text style={styles.competition} numberOfLines={1}>{competition || 'Cricket'}</Text>
      {trailing}
    </View>
  );
}

function TeamLine({ team, batting }) {
  return (
    <View style={styles.teamLine}>
      <TeamMark name={team.name} size={24} />
      <Text style={[styles.teamName, batting && styles.teamActive]} numberOfLines={1}>{team.name}</Text>
      <Text style={[styles.teamScore, !batting && styles.teamScoreDim]}>{clean(team.runs)}{team.wickets != null ? `/${team.wickets}` : ''}</Text>
      <Text style={styles.overs}>{team.overs != null ? `${team.overs} ov` : ''}</Text>
    </View>
  );
}

export function LiveMatchCard({ match, onPress }) {
  const need = match.target != null && match.ballsLeft != null
    ? Math.max(0, match.target - (Number(match.batting?.runs) || 0)) : null;
  const updated = match.verifiedAt ? Date.parse(match.verifiedAt) : NaN;
  const age = Number.isFinite(updated) ? Math.max(0, Math.floor((Date.now() - updated) / 60000)) : null;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Live score: ${match.batting.name} against ${match.bowling.name}`} style={({ pressed }) => [styles.card, styles.liveCard, pressed && styles.pressed]}>
      <Meta competition={match.series || match.competition} trailing={<View style={styles.liveBadge}><View style={styles.liveDot} /><Text style={styles.liveLabel}>LIVE</Text></View>} />
      <View style={styles.teams}>
        <TeamLine team={match.batting} batting />
        <TeamLine team={match.bowling} />
      </View>
      <View style={styles.foot}>
        <Text style={styles.situation} numberOfLines={2}>{need > 0 ? `${need} needed from ${match.ballsLeft} balls` : match.statusText || 'Match in progress'}</Text>
        <Text style={styles.updated}>{age == null ? 'Verified score' : age < 1 ? 'Just verified' : `Verified ${age}m ago`}</Text>
      </View>
    </Pressable>
  );
}

export function FixtureMatchCard({ fixture, today, onPress, featured = false, awaiting = false }) {
  const date = parts(fixture.date);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open fixture ${fixture.title}`} style={({ pressed }) => [styles.card, featured && styles.featured, pressed && styles.pressed]}>
      <Meta competition={fixture.competition} trailing={<Text style={styles.date}>{relativeDay(fixture.date, today)} · {date.date} {date.month}</Text>} />
      <View style={styles.fixtureRow}>
        <MarkPair title={fixture.title} size={23} />
        <Text style={styles.fixtureTitle} numberOfLines={2}>{fixture.title}</Text>
      </View>
      <View style={styles.foot}>
        <Text style={styles.fixtureTime}>{awaiting ? 'Start awaiting confirmation' : fixture.time && !/\b(?:tbc|tbd|to be confirmed)\b/i.test(fixture.time) ? `${fixture.time} NPT` : 'Time to be confirmed'}</Text>
        {fixture.venue ? <Text style={styles.venue} numberOfLines={1}>{fixture.venue}</Text> : null}
      </View>
    </Pressable>
  );
}

export function ResultMatchCard({ result, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open result ${resultTitle(result)}`} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Meta competition={result.competition} trailing={<Text style={styles.date}>{result.date ? `${parts(result.date).date} ${parts(result.date).month}` : 'Result'}</Text>} />
      <Text style={styles.resultTitle} numberOfLines={1}>{resultTitle(result)}</Text>
      {(result.lines || []).slice(0, 2).map((line, index) => (
        <View key={`${line.team}-${index}`} style={styles.resultLine}>
          <View style={styles.resultTeam}><TeamMark name={line.team} size={19} /><Text style={styles.resultName} numberOfLines={1}>{line.team}</Text></View>
          <Text style={styles.resultScore}>{clean(line.score)}{line.overs ? <Text style={styles.overs}>  ({line.overs})</Text> : null}</Text>
        </View>
      ))}
      {result.summary ? <Text style={styles.resultSummary} numberOfLines={2}>{result.summary}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: colors.hairline },
  liveCard: { borderColor: colors.border },
  featured: { padding: 18 },
  pressed: { opacity: 0.72 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 15 },
  competition: { color: colors.muted, fontSize: 12, fontWeight: '700', flex: 1 },
  date: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.liveTint, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 6 },
  liveDot: { width: 6, height: 6, backgroundColor: colors.live, borderRadius: 3 },
  liveLabel: { color: colors.live, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  teams: { gap: 10 },
  teamLine: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 28 },
  teamName: { color: colors.text2, fontSize: 15, fontWeight: '600', flex: 1 },
  teamActive: { color: colors.text, fontWeight: '800' },
  teamScore: { color: colors.text, fontSize: 19, fontWeight: '800', fontVariant: ['tabular-nums'] },
  teamScoreDim: { color: colors.text2 },
  overs: { color: colors.muted, fontSize: 11, minWidth: 43, textAlign: 'right', fontVariant: ['tabular-nums'] },
  foot: { borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: 11, marginTop: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  situation: { color: colors.text2, fontSize: 12.5, fontWeight: '600', flex: 1 },
  updated: { color: colors.muted, fontSize: 11 },
  fixtureRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  fixtureTitle: { color: colors.text, fontSize: 19, lineHeight: 24, fontWeight: '800', flex: 1 },
  fixtureTime: { color: colors.accent, fontSize: 13, fontWeight: '800' },
  venue: { color: colors.muted, fontSize: 11.5, flex: 1, textAlign: 'right' },
  resultTitle: { color: colors.muted, fontSize: 12, marginBottom: 10 },
  resultLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 5 },
  resultTeam: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  resultName: { color: colors.text, fontSize: 14, fontWeight: '700', flex: 1 },
  resultScore: { color: colors.text, fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  resultSummary: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 8 },
});
