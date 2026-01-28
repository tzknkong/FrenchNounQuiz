import React from 'react';
import { StatsScreen } from '@/src/components/StatsScreen';
import { useRouter } from 'expo-router';
import { View, StyleSheet } from 'react-native';

export default function StatsTab() {
  const router = useRouter();
  
  // Use replace to switch tabs without adding to stack within tabs (though tabs are special)
  // Actually, navigating to another tab usually works with push or direct link.
  return (
    <View style={styles.container}>
      <StatsScreen onStartReview={() => router.navigate('/')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40, // Add some padding for status bar if header is hidden
    backgroundColor: '#F9FAFB',
  },
});
