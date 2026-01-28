import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useQuiz } from '../context/QuizContext';
import { frenchNouns } from '../data/frenchNouns';
import * as Speech from 'expo-speech';
import { IconSymbol } from '@/components/ui/icon-symbol';

export function WrongAnswersScreen() {
  const { state } = useQuiz();

  const speak = (text: string) => {
    Speech.speak(text, { language: 'fr-FR' });
  };

  // Get noun details for each wrong answer
  const wrongAnswerDetails = state.wrongAnswers.map(wrong => {
    const noun = frenchNouns.find(n => n.id === wrong.nounId);
    return {
      ...wrong,
      noun
    };
  }).filter(item => item.noun !== undefined);

  // Sort by correctStreak (ascending) so words needing most practice are first
  const sortedWrongAnswers = [...wrongAnswerDetails].sort((a, b) => {
    // First by correctStreak (lower = needs more practice)
    if (a.correctStreak !== b.correctStreak) {
      return a.correctStreak - b.correctStreak;
    }
    // Then by questionsSinceWrong (higher = seen less recently)
    return b.questionsSinceWrong - a.questionsSinceWrong;
  });

  const getProgressColor = (correctStreak: number) => {
    if (correctStreak === 0) return '#EF4444'; // Red - needs practice
    if (correctStreak === 1) return '#F59E0B'; // Orange - started
    if (correctStreak === 2) return '#10B981'; // Green - almost there
    return '#3B82F6'; // Blue - mastered (shouldn't appear)
  };

  const getProgressText = (correctStreak: number) => {
    if (correctStreak === 0) return 'Needs practice';
    if (correctStreak === 1) return '1/3 correct';
    if (correctStreak === 2) return '2/3 correct';
    return 'Mastered';
  };

  if (wrongAnswerDetails.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <IconSymbol name="checkmark.circle.fill" size={64} color="#10B981" />
        <Text style={styles.emptyTitle}>No Wrong Answers!</Text>
        <Text style={styles.emptySubtitle}>
          Keep practicing and any words you get wrong will appear here for review.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Words to Learn</Text>
        <Text style={styles.subtitle}>
          {wrongAnswerDetails.length} word{wrongAnswerDetails.length !== 1 ? 's' : ''} to master
        </Text>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
          <Text style={styles.legendText}>Needs practice</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
          <Text style={styles.legendText}>1/3</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
          <Text style={styles.legendText}>2/3</Text>
        </View>
      </View>

      <View style={styles.list}>
        {sortedWrongAnswers.map((item) => {
          if (!item.noun) return null;
          
          return (
            <View key={item.nounId} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.wordSection}>
                  <Text style={styles.frenchWord}>{item.noun.french}</Text>
                  <TouchableOpacity 
                    style={styles.speakerIcon}
                    onPress={() => speak(item.noun!.french)}
                  >
                    <IconSymbol name="speaker.wave.2.fill" size={18} color="#3B82F6" />
                  </TouchableOpacity>
                </View>
                <View style={[styles.progressBadge, { backgroundColor: getProgressColor(item.correctStreak) }]}>
                  <Text style={styles.progressBadgeText}>{item.correctStreak}/3</Text>
                </View>
              </View>
              
              <Text style={styles.englishWord}>{item.noun.english}</Text>
              
              <View style={styles.cardDetails}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Gender:</Text>
                  <Text style={[
                    styles.detailValue,
                    { color: item.noun.gender === 'masculine' ? '#3B82F6' : '#EC4899' }
                  ]}>
                    {item.noun.gender}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Number:</Text>
                  <Text style={styles.detailValue}>{item.noun.number}</Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.statusText}>
                  {getProgressText(item.correctStreak)}
                </Text>
                <Text style={styles.nextReviewText}>
                  {item.questionsSinceWrong >= 20 
                    ? 'Due now!' 
                    : item.questionsSinceWrong >= 10
                    ? 'Coming soon'
                    : `In ~${20 - item.questionsSinceWrong} questions`
                  }
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.tipSection}>
        <Text style={styles.tipTitle}>Tips for Learning</Text>
        <Text style={styles.tipText}>
          - Tap the speaker icon to hear pronunciation
        </Text>
        <Text style={styles.tipText}>
          - Words will automatically appear in your quiz
        </Text>
        <Text style={styles.tipText}>
          - Answer correctly 3 times to master a word
        </Text>
        <Text style={styles.tipText}>
          - Masculine nouns use "le/un", feminine use "la/une"
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 10,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 5,
  },
  legend: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 15,
    gap: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#6B7280',
  },
  list: {
    padding: 20,
    paddingTop: 0,
    gap: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  wordSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  frenchWord: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  speakerIcon: {
    padding: 5,
  },
  progressBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  progressBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  englishWord: {
    fontSize: 18,
    color: '#6B7280',
    marginBottom: 12,
  },
  cardDetails: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    gap: 5,
  },
  detailLabel: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  statusText: {
    fontSize: 13,
    color: '#6B7280',
  },
  nextReviewText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  tipSection: {
    margin: 20,
    backgroundColor: '#EBF5FF',
    padding: 16,
    borderRadius: 12,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 10,
  },
  tipText: {
    fontSize: 14,
    color: '#3B82F6',
    marginBottom: 5,
  },
});
