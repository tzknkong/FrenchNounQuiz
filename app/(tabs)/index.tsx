import React from 'react';
import { View, StyleSheet } from 'react-native';
import { QuizScreen } from '@/src/components/QuizScreen';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <QuizScreen />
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
