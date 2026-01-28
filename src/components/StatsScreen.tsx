import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useQuiz } from '../context/QuizContext';

export function StatsScreen({ onStartReview }: { onStartReview: () => void }) {
  const { state, dispatch } = useQuiz();

  const accuracy = state.totalQuestions > 0 
    ? Math.round((state.score / state.totalQuestions) * 100) 
    : 0;

  const resetStats = () => {
    dispatch({ type: 'RESET_QUIZ' });
  };

  const startReview = () => {
    dispatch({ type: 'START_REVIEW_MODE' });
    onStartReview();
  };

  // Get words that need more practice (correctStreak < 3)
  const getNeedsPractice = () => {
    return state.wrongAnswers.filter(wrong => wrong.correctStreak < 3);
  };

  // Get words close to being mastered (correctStreak >= 1)
  const getAlmostMastered = () => {
    return state.wrongAnswers.filter(wrong => wrong.correctStreak >= 1 && wrong.correctStreak < 3);
  };

  const needsPractice = getNeedsPractice();
  const almostMastered = getAlmostMastered();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Progress</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{state.score}</Text>
          <Text style={styles.statLabel}>Correct Answers</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{state.totalQuestions}</Text>
          <Text style={styles.statLabel}>Total Questions</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{accuracy}%</Text>
          <Text style={styles.statLabel}>Accuracy</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{state.bestStreak}</Text>
          <Text style={styles.statLabel}>Best Streak</Text>
        </View>
      </View>

      <View style={styles.reviewSection}>
        <Text style={styles.sectionTitle}>Learning Progress</Text>
        <Text style={styles.reviewInfo}>
          Words to master: {state.wrongAnswers.length}
        </Text>
        <Text style={styles.reviewInfo}>
          Almost mastered (1-2 correct): {almostMastered.length}
        </Text>
        <Text style={styles.reviewSubInfo}>
          (Need 3 correct answers in a row to master a word)
        </Text>
        
        {state.wrongAnswers.length > 0 && (
          <View style={styles.progressInfo}>
            <Text style={styles.progressTitle}>How it works:</Text>
            <Text style={styles.progressText}>
              - Wrong answers appear automatically within 20 questions
            </Text>
            <Text style={styles.progressText}>
              - Answer correctly 3 times to master a word
            </Text>
            <Text style={styles.progressText}>
              - Wrong again? Counter resets to 0
            </Text>
          </View>
        )}
        
        {state.wrongAnswers.length > 0 && (
          <TouchableOpacity style={styles.reviewButton} onPress={startReview}>
            <Text style={styles.reviewButtonText}>Practice All Wrong Answers</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.actionsSection}>
        <TouchableOpacity style={styles.resetButton} onPress={resetStats}>
          <Text style={styles.resetButtonText}>Reset All Stats</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
    gap: 15,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    width: '48%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
    textAlign: 'center',
  },
  reviewSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 10,
  },
  reviewInfo: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 5,
  },
  reviewSubInfo: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
    marginBottom: 10,
  },
  progressInfo: {
    backgroundColor: '#F3F4F6',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  reviewButton: {
    backgroundColor: '#10B981',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  reviewButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  actionsSection: {
    gap: 15,
  },
  resetButton: {
    backgroundColor: '#EF4444',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
