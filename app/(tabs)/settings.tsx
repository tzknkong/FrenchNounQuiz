import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SettingsScreen } from '@/src/components/SettingsScreen';

export default function SettingsTab() {
  return (
    <View style={styles.container}>
      <SettingsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    backgroundColor: '#F9FAFB',
  },
});
