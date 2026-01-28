import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { useQuiz } from '../context/QuizContext';
import { getUniqueCategories, QuizType } from '../data/frenchNouns';

const QUIZ_TYPES: { type: QuizType; label: string; description: string }[] = [
  { type: 'gender', label: 'Gender Quiz', description: 'Guess masculine or feminine' },
  { type: 'frenchToEnglish', label: 'French to English', description: 'Translate French to English' },
  { type: 'englishToFrench', label: 'English to French', description: 'Translate English to French' },
];

export function SettingsScreen() {
  const { state, dispatch } = useQuiz();
  const allCategories = getUniqueCategories();

  const handleToggleCategory = (category: string) => {
    dispatch({ type: 'TOGGLE_CATEGORY', category });
  };

  const handleSelectAllCategories = () => {
     if (isAllCategoriesSelected) {
         dispatch({ type: 'SET_ALL_CATEGORIES', categories: [] });
     } else {
         dispatch({ type: 'SET_ALL_CATEGORIES', categories: allCategories });
     }
  };

  const handleToggleQuizType = (quizType: QuizType) => {
    dispatch({ type: 'TOGGLE_QUIZ_TYPE', quizType });
  };

  const isAllCategoriesSelected = state.selectedCategories.length === allCategories.length || state.selectedCategories.length === 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Quiz Types Section */}
      <View style={styles.section}>
        <View style={styles.header}>
          <Text style={styles.title}>Quiz Types</Text>
        </View>
        
        <Text style={styles.subtitle}>
          Select which types of questions you want to practice. At least one type must be selected.
        </Text>

        <View style={styles.list}>
          {QUIZ_TYPES.map((quizTypeItem) => {
            const isSelected = state.selectedQuizTypes.includes(quizTypeItem.type);
            const canToggle = isSelected ? state.selectedQuizTypes.length > 1 : true;
            
            return (
              <View key={quizTypeItem.type} style={styles.item}>
                <View style={styles.itemContent}>
                  <Text style={styles.itemText}>{quizTypeItem.label}</Text>
                  <Text style={styles.itemDescription}>{quizTypeItem.description}</Text>
                </View>
                <Switch
                  value={isSelected}
                  onValueChange={() => handleToggleQuizType(quizTypeItem.type)}
                  disabled={!canToggle}
                  trackColor={{ false: '#D1D5DB', true: '#3B82F6' }}
                  thumbColor={'#FFFFFF'}
                />
              </View>
            );
          })}
        </View>
      </View>

      {/* Categories Section hidden per user request */}
      {/* 
      <View style={styles.section}>
        <View style={styles.header}>
          <Text style={styles.title}>Categories</Text>
          <TouchableOpacity onPress={handleSelectAllCategories}>
            <Text style={styles.selectAllText}>
              {isAllCategoriesSelected && state.selectedCategories.length !== 0 ? 'Deselect All' : 'Select All'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.subtitle}>
           Select categories to include in your quiz. If none are selected, all categories will be used.
        </Text>

        <View style={styles.list}>
          {allCategories.map((category) => {
            const isSelected = state.selectedCategories.length === 0 || state.selectedCategories.includes(category);
            return (
              <View key={category} style={styles.item}>
                <Text style={styles.itemText}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Text>
                <Switch
                  value={isSelected}
                  onValueChange={() => handleToggleCategory(category)}
                  trackColor={{ false: '#D1D5DB', true: '#3B82F6' }}
                  thumbColor={'#FFFFFF'}
                />
              </View>
            );
          })}
        </View>
      </View>
      */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    paddingBottom: 60,
  },
  section: {
    padding: 20,
    borderBottomWidth: 8,
    borderBottomColor: '#E5E7EB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
  },
  selectAllText: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  list: {
    gap: 0,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  itemContent: {
    flex: 1,
    marginRight: 10,
  },
  itemText: {
    fontSize: 18,
    color: '#374151',
  },
  itemDescription: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 2,
  },
});
