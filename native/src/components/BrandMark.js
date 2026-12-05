import React from 'react';
import { StyleSheet, View } from 'react-native';
import Text from './T.js';
import { colors } from '../theme.js';

export default function BrandMark({ size = 24, inverted = false }) {
  return (
    <View accessibilityLabel="willowPoint" style={styles.row}>
      <View style={[styles.bar, { height: size * 0.8, backgroundColor: inverted ? colors.onAccent : colors.accent }]} />
      <Text style={{ color: inverted ? colors.onAccent : colors.text, fontSize: size, fontWeight: '800', letterSpacing: -0.8 }}>
        willow<Text style={{ color: inverted ? colors.onAccent : colors.accent }}>Point</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 8 }, bar: { width: 4, borderRadius: 2 } });
