// Use the platform's readable UI face for text, controls, and score numerals.
import React from 'react';
import { Text as RNText, TextInput as RNTextInput } from 'react-native';

export function Text({ style, ...props }) {
  return <RNText {...props} style={style} />;
}

export function TextInput({ style, ...props }) {
  return <RNTextInput {...props} style={style} />;
}

export default Text;
