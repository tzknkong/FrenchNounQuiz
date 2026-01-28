import React from 'react';
import { WrongAnswersScreen } from '@/src/components/WrongAnswersScreen';
import { View, StyleSheet } from 'react-native';

export default function ReviewTab() {
  return (
    <View style={styles.container}>
      <WrongAnswersScreen />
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
