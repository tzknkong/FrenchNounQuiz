import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { useQuiz } from '../context/QuizContext';
import { generateQuizQuestion, generateReviewQuestion } from '../data/frenchNouns';
import * as Speech from 'expo-speech';
import { IconSymbol } from '@/components/ui/icon-symbol';

export function QuizScreen() {
  const { state, dispatch } = useQuiz();
  const [selectedAnswer, setSelectedAnswer] = React.useState<string | null>(null);
  const [showResult, setShowResult] = React.useState(false);
  const fadeAnim = React.useRef(new Animated.Value(1)).current;

  // Convert wrongAnswers to the format expected by generateQuizQuestion
  const getWrongAnswerInfo = React.useCallback(() => {
    return state.wrongAnswers.map(w => ({
      nounId: w.nounId,
      questionsSinceWrong: w.questionsSinceWrong,
      correctStreak: w.correctStreak
    }));
  }, [state.wrongAnswers]);

  React.useEffect(() => {
    if (!state.currentQuestion) {
      const wrongAnswerInfo = getWrongAnswerInfo();
      let question;
      
      if (state.isReviewMode) {
        // Legacy review mode - still supported
        const reviewIds = state.wrongAnswers.map(w => w.nounId);
        if (reviewIds.length === 0) {
          dispatch({ type: 'END_REVIEW_MODE' });
          question = generateQuizQuestion(undefined, state.selectedCategories, state.selectedQuizTypes, wrongAnswerInfo);
        } else {
          question = generateReviewQuestion(reviewIds, state.selectedQuizTypes);
        }
      } else {
        // Normal mode - wrong answers are automatically mixed in
        question = generateQuizQuestion(undefined, state.selectedCategories, state.selectedQuizTypes, wrongAnswerInfo);
      }
      dispatch({ type: 'START_QUIZ', question });
    }
  }, [state.currentQuestion, state.isReviewMode, state.selectedCategories, state.selectedQuizTypes, dispatch, getWrongAnswerInfo]);

  const speak = (text: string) => {
    Speech.speak(text, { language: 'fr-FR' });
  };

  const handleAnswer = (answer: string) => {
    if (showResult) return;
    
    setSelectedAnswer(answer);
    const isCorrect = answer === state.currentQuestion?.correctAnswer;
    
    Animated.timing(fadeAnim, {
      toValue: 0.7,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowResult(true);
      dispatch({ type: 'ANSWER_QUESTION', isCorrect });
      
      if (!isCorrect && state.currentQuestion) {
        dispatch({ type: 'ADD_WRONG_ANSWER', nounId: state.currentQuestion.noun.id });
      }
      
      // Auto-pronounce on answer
      if (state.currentQuestion) {
        speak(state.currentQuestion.noun.french);
      }
      
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  };


  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setShowResult(false);
    
    // Increment counters for all wrong answers before generating next question
    dispatch({ type: 'INCREMENT_QUESTION_COUNTERS' });
    
    const wrongAnswerInfo = getWrongAnswerInfo();
    let question;
    
    if (state.isReviewMode) {
      const reviewIds = state.wrongAnswers.map(w => w.nounId);
      if (reviewIds.length === 0) {
        dispatch({ type: 'END_REVIEW_MODE' });
        question = generateQuizQuestion(undefined, state.selectedCategories, state.selectedQuizTypes, wrongAnswerInfo);
      } else {
        question = generateReviewQuestion(reviewIds, state.selectedQuizTypes);
      }
    } else {
      question = generateQuizQuestion(undefined, state.selectedCategories, state.selectedQuizTypes, wrongAnswerInfo);
    }
    
    dispatch({ type: 'NEXT_QUESTION', question });
  };

  const getQuestionText = () => {
    if (!state.currentQuestion) return '';
    
    const { noun, questionType, displayWord } = state.currentQuestion;
    switch (questionType) {
      case 'gender':
        return `What is the gender of "${displayWord}"?`;
      case 'number':
        return `What is the number of "${displayWord}"?`;
      case 'both':
        return `What is the gender and number of "${displayWord}"?`;
      case 'frenchToEnglish':
        return `What does "${displayWord}" mean in English?`;
      case 'englishToFrench':
        return `How do you say "${displayWord}" in French?`;
      default:
        return '';
    }
  };

  const getHintText = () => {
    if (!state.currentQuestion) return '';
    
    const { noun, questionType } = state.currentQuestion;
    switch (questionType) {
      case 'gender':
      case 'number':
      case 'both':
        return noun.english;
      case 'frenchToEnglish':
        return `(${noun.gender})`;
      case 'englishToFrench':
        return '';
      default:
        return noun.english;
    }
  };

  const getAnswerColor = (answer: string) => {
    if (!showResult || !selectedAnswer) return '#E5E7EB';
    
    if (answer === state.currentQuestion?.correctAnswer) {
      return '#10B981';
    }
    
    if (answer === selectedAnswer && answer !== state.currentQuestion?.correctAnswer) {
      return '#EF4444';
    }
    
    return '#E5E7EB';
  };

  const getAnswerTextColor = (answer: string) => {
    if (!showResult) return '#1F2937';
    if (answer === state.currentQuestion?.correctAnswer) return '#FFFFFF';
    if (answer === selectedAnswer && answer !== state.currentQuestion?.correctAnswer) return '#FFFFFF';
    return '#1F2937';
  };

  const formatAnswer = (answer: string) => {
    // For translation questions, show the answer as-is
    const questionType = state.currentQuestion?.questionType;
    if (questionType === 'frenchToEnglish' || questionType === 'englishToFrench') {
      return answer;
    }
    // For gender/number questions, capitalize first letter
    return answer.charAt(0).toUpperCase() + answer.slice(1);
  };

  // Check if current question is a review question
  const isReviewQuestion = state.currentQuestion?.isReviewQuestion || false;
  
  // Get progress info for current word if it's in wrong answers
  const getCurrentWordProgress = () => {
    if (!state.currentQuestion) return null;
    const wrongAnswer = state.wrongAnswers.find(w => w.nounId === state.currentQuestion?.noun.id);
    if (wrongAnswer) {
      return `${wrongAnswer.correctStreak}/3 correct`;
    }
    return null;
  };

  if (!state.currentQuestion) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const hintText = getHintText();
  const wordProgress = getCurrentWordProgress();

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView 
        showsVerticalScrollIndicator={true} 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.score}>Score: {state.score}/{state.totalQuestions}</Text>
            {state.isReviewMode && <Text style={styles.reviewModeText}>Review Mode</Text>}
            {isReviewQuestion && !state.isReviewMode && (
              <Text style={styles.reviewBadge}>Review</Text>
            )}
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.streak}>Streak: {state.streak}</Text>
            {state.wrongAnswers.length > 0 && (
              <Text style={styles.wrongCount}>{state.wrongAnswers.length} to review</Text>
            )}
          </View>
        </View>

        <View style={styles.questionContainer}>
          {hintText ? <Text style={styles.englishHint}>{hintText}</Text> : null}
          <Text style={styles.question}>{getQuestionText()}</Text>
          {wordProgress && (
            <Text style={styles.progressText}>{wordProgress}</Text>
          )}
          <TouchableOpacity 
            style={styles.speakerButton} 
            onPress={() => state.currentQuestion && speak(state.currentQuestion.noun.french)}
          >
            <IconSymbol name="speaker.wave.2.fill" size={24} color="#3B82F6" />
            <Text style={styles.speakerText}>Listen</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.optionsContainer}>
          {state.currentQuestion.options.map((option) => (
            <TouchableOpacity
              key={option}
              style={[styles.option, { backgroundColor: getAnswerColor(option) }]}
              onPress={() => handleAnswer(option)}
              disabled={showResult}
            >
              <Text style={[styles.optionText, { color: getAnswerTextColor(option) }]}>
                {formatAnswer(option)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {showResult && (
          <View style={styles.resultContainer}>
            <Text style={[
              styles.resultText,
              { color: selectedAnswer === state.currentQuestion?.correctAnswer ? '#10B981' : '#EF4444' }
            ]}>
              {selectedAnswer === state.currentQuestion?.correctAnswer ? 'Correct!' : 'Wrong!'}
            </Text>
            <Text style={styles.correctAnswer}>
              {state.currentQuestion.questionType === 'frenchToEnglish' 
                ? `${state.currentQuestion.noun.french} = ${state.currentQuestion.correctAnswer}`
                : state.currentQuestion.questionType === 'englishToFrench'
                ? `${state.currentQuestion.noun.english} = ${state.currentQuestion.correctAnswer}`
                : `Correct answer: ${state.currentQuestion.correctAnswer}`
              }
            </Text>
            <TouchableOpacity style={styles.nextButton} onPress={handleNextQuestion}>
              <Text style={styles.nextButtonText}>Next Question</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100, // Extra space to ensure we can scroll past buttons
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  score: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  reviewModeText: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '600',
    marginTop: 2,
  },
  reviewBadge: {
    fontSize: 12,
    color: '#FFFFFF',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
    overflow: 'hidden',
    fontWeight: '600',
  },
  streak: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  wrongCount: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 2,
  },
  questionContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  englishHint: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  question: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
  },
  progressText: {
    fontSize: 14,
    color: '#8B5CF6',
    marginTop: 8,
    fontWeight: '500',
  },
  speakerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5FF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 15,
    gap: 8,
  },
  speakerText: {
    color: '#3B82F6',
    fontWeight: '600',
    fontSize: 16,
  },
  optionsContainer: {
    gap: 15,
  },
  option: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  resultContainer: {
    alignItems: 'center',
    marginTop: 30,
    gap: 10,
  },
  resultText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  correctAnswer: {
    fontSize: 16,
    color: '#6B7280',
  },
  nextButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
