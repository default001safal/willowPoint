// Imperative navigation helpers so any component can open records, search, or Cue.
import { createNavigationContainerRef, StackActions } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

function activeTabRoute() {
  const state = navigationRef.getRootState();
  return state?.routes?.[state.index];
}

export function openRecord(layer) {
  if (!navigationRef.isReady()) return;
  const route = activeTabRoute();
  const tab = route?.name;
  // Record is a nested stack screen, never a route on the root tab navigator.
  const target = tab === 'ProfileTab' || tab === 'DiscoverTab' ? tab : 'HomeTab';
  if (target === tab && route.state?.type === 'stack') {
    navigationRef.dispatch({ ...StackActions.push('Record', layer), target: route.state.key });
  } else {
    navigationRef.navigate(target, { screen: 'Record', params: layer });
  }
}

export function openSearch(initial = {}) {
  if (!navigationRef.isReady()) return;
  const tab = activeTabRoute()?.name === 'DiscoverTab' ? 'DiscoverTab' : 'HomeTab';
  navigationRef.navigate(tab, { screen: 'Search', params: { initial } });
}

export function askCue(question) {
  queueCueQuestion(question);
  if (navigationRef.isReady()) navigationRef.navigate('CueTab', { screen: 'CueAnswer' });
}

// Cross-tab pending question queue (CueChatProvider subscribes).
let listener = null;
export function queueCueQuestion(question) {
  if (listener) listener(question);
  else pendingQueue.push(question);
}
const pendingQueue = [];
export function attachCueQueue(fn) {
  listener = fn;
  while (pendingQueue.length) fn(pendingQueue.shift());
  return () => { if (listener === fn) listener = null; };
}
