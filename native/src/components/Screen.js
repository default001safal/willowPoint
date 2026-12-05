// Layer-screen scaffold: title, eyebrow, and close — the native PushLayer.
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Text from './T.js';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme.js';
import * as I from './Icons.js';

export default function Screen({ title, eyebrow, onClose, children, footer }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
      <View style={styles.head}>
        {onClose ? (
          <Pressable accessibilityLabel="Back" onPress={onClose} style={styles.closeBtn}>
            <I.Chevron size={20} color={colors.text2} style={{ transform: [{ rotate: '180deg' }] }} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {eyebrow ? <Text style={styles.eyebrow} numberOfLines={1}>{eyebrow}</Text> : null}
        </View>
      </View>
      <View style={styles.body}>{children}</View>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.screen },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.divider, minHeight: 64 },
  eyebrow: { color: colors.muted, fontSize: 11.5, marginTop: 2 },
  title: { color: colors.text, fontSize: 17, fontWeight: '800' },
  closeBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  footer: { borderTopWidth: 1, borderTopColor: colors.divider, paddingHorizontal: 20, paddingTop: 10 },
});
