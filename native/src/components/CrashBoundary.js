// Production crash surface: shows the real error instead of letting the OS
// report "app keeps stopping" with no detail. Render errors are caught by the
// boundary; global/async errors come through ErrorUtils and land here too.
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Text from './T.js';
import { colors } from '../theme.js';
import * as Updates from 'expo-updates';

export default class CrashBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    this.setState({ error, componentStack: info?.componentStack || '' });
  }

  componentDidMount() {
    CrashBoundary.instance = this;
  }

  componentWillUnmount() {
    if (CrashBoundary.instance === this) CrashBoundary.instance = null;
  }

  retry = async () => {
    try {
      await Updates.reloadAsync();
    } catch {
      this.setState({ error: null, componentStack: '' });
    }
  };

  render() {
    const { error, componentStack } = this.state;
    if (!error) return this.props.children;
    return (
      <View style={{ flex: 1, backgroundColor: colors.canvas, padding: 24, paddingTop: 80 }}>
        <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800' }}>We couldn’t load this screen</Text>
        <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8 }}>Restart willowPoint to try again.</Text>
        <Pressable accessibilityRole="button" onPress={this.retry} style={{ backgroundColor: colors.accent, borderRadius: 14, paddingHorizontal: 18, minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 20 }}><Text style={{ color: colors.onAccent, fontSize: 14, fontWeight: '700' }}>Restart app</Text></Pressable>
        {__DEV__ && <ScrollView style={{ marginTop: 24 }}><Text selectable style={{ color: colors.text, fontSize: 12, lineHeight: 18 }}>{String(error && (error.stack || error.message || error))}</Text>{!!componentStack && <Text selectable style={{ color: colors.muted, fontSize: 11, marginTop: 16, lineHeight: 17 }}>{componentStack}</Text>}</ScrollView>}
      </View>
    );
  }
}

if (typeof ErrorUtils !== 'undefined' && ErrorUtils.setGlobalHandler) {
  ErrorUtils.setGlobalHandler((error, isFatal) => {
    if (CrashBoundary.instance) {
      CrashBoundary.instance.setState({ error, componentStack: `(global handler, isFatal=${isFatal})` });
    } else {
      console.error('[willowPoint] global error:', error);
    }
  });
}
