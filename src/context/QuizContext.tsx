import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QuizQuestion, QuizType } from '../data/frenchNouns';

export interface WrongAnswer {
  nounId: string;
  timestamp: number;
  questionsSinceWrong: number;  // Counts questions since this was added/last shown
  correctStreak: number;        // How many times answered correctly in a row (need 3 to remove)
}

export interface QuizState {
  currentQuestion: QuizQuestion | null;
  score: number;
  totalQuestions: number;
  wrongAnswers: WrongAnswer[];
  isReviewMode: boolean;
  streak: number;
  bestStreak: number;
  selectedCategories: string[];
  selectedQuizTypes: QuizType[];
}

type QuizAction =
  | { type: 'START_QUIZ'; question: QuizQuestion }
  | { type: 'ANSWER_QUESTION'; isCorrect: boolean }
  | { type: 'NEXT_QUESTION'; question: QuizQuestion }
  | { type: 'ADD_WRONG_ANSWER'; nounId: string }
  | { type: 'INCREMENT_QUESTION_COUNTERS' }
  | { type: 'START_REVIEW_MODE' }
  | { type: 'END_REVIEW_MODE' }
  | { type: 'RESET_QUIZ' }
  | { type: 'UPDATE_STREAK'; streak: number }
  | { type: 'LOAD_STATE'; loadedState: Partial<QuizState> }
  | { type: 'TOGGLE_CATEGORY'; category: string }
  | { type: 'SET_ALL_CATEGORIES'; categories: string[] }
  | { type: 'TOGGLE_QUIZ_TYPE'; quizType: QuizType }
  | { type: 'SET_QUIZ_TYPES'; quizTypes: QuizType[] };

const initialState: QuizState = {
  currentQuestion: null,
  score: 0,
  totalQuestions: 0,
  wrongAnswers: [],
  isReviewMode: false,
  streak: 0,
  bestStreak: 0,
  selectedCategories: [],
  selectedQuizTypes: ['gender'],
};

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'START_QUIZ':
      return {
        ...state,
        currentQuestion: action.question,
        totalQuestions: state.totalQuestions + 1,
      };
    
    case 'ANSWER_QUESTION': {
      const newScore = action.isCorrect ? state.score + 1 : state.score;
      const newStreak = action.isCorrect ? state.streak + 1 : 0;
      const newBestStreak = Math.max(newStreak, state.bestStreak);
      
      let updatedWrongAnswers = state.wrongAnswers;
      
      if (state.currentQuestion) {
        const nounId = state.currentQuestion.noun.id;
        const existingWrong = state.wrongAnswers.find(w => w.nounId === nounId);
        
        if (existingWrong) {
          if (action.isCorrect) {
            // Increment correctStreak, reset questionsSinceWrong
            const newCorrectStreak = existingWrong.correctStreak + 1;
            
            if (newCorrectStreak >= 3) {
              // Remove from wrongAnswers - user has mastered this word
              updatedWrongAnswers = state.wrongAnswers.filter(w => w.nounId !== nounId);
            } else {
              // Update the entry
              updatedWrongAnswers = state.wrongAnswers.map(w =>
                w.nounId === nounId
                  ? { ...w, correctStreak: newCorrectStreak, questionsSinceWrong: 0 }
                  : w
              );
            }
          } else {
            // Reset correctStreak and questionsSinceWrong on wrong answer
            updatedWrongAnswers = state.wrongAnswers.map(w =>
              w.nounId === nounId
                ? { ...w, correctStreak: 0, questionsSinceWrong: 0 }
                : w
            );
          }
        }
      }
      
      return {
        ...state,
        score: newScore,
        streak: newStreak,
        bestStreak: newBestStreak,
        wrongAnswers: updatedWrongAnswers
      };
    }
    
    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestion: action.question,
        totalQuestions: state.totalQuestions + 1,
      };
    
    case 'ADD_WRONG_ANSWER': {
      const now = Date.now();
      const existingWrong = state.wrongAnswers.find(w => w.nounId === action.nounId);
      
      if (existingWrong) {
        // Reset counters since they got it wrong again
        const updatedWrongAnswers = state.wrongAnswers.map(w =>
          w.nounId === action.nounId
            ? { ...w, timestamp: now, questionsSinceWrong: 0, correctStreak: 0 }
            : w
        );
        return { ...state, wrongAnswers: updatedWrongAnswers };
      } else {
        // Add new wrong answer
        const newWrongAnswer: WrongAnswer = {
          nounId: action.nounId,
          timestamp: now,
          questionsSinceWrong: 0,
          correctStreak: 0,
        };
        return { ...state, wrongAnswers: [...state.wrongAnswers, newWrongAnswer] };
      }
    }
    
    case 'INCREMENT_QUESTION_COUNTERS':
      return {
        ...state,
        wrongAnswers: state.wrongAnswers.map(w => ({
          ...w,
          questionsSinceWrong: w.questionsSinceWrong + 1
        }))
      };
    
    case 'START_REVIEW_MODE':
      return { ...state, isReviewMode: true, currentQuestion: null };
    
    case 'END_REVIEW_MODE':
      return { ...state, isReviewMode: false, currentQuestion: null };
    
    case 'RESET_QUIZ':
      return {
        ...initialState,
        wrongAnswers: state.wrongAnswers,
        bestStreak: state.bestStreak,
        selectedCategories: state.selectedCategories,
        selectedQuizTypes: state.selectedQuizTypes,
      };
    
    case 'UPDATE_STREAK':
      return {
        ...state,
        streak: action.streak,
        bestStreak: Math.max(action.streak, state.bestStreak),
      };
    
    case 'LOAD_STATE':
      return {
        ...state,
        ...action.loadedState,
      };

    case 'TOGGLE_CATEGORY': {
      const category = action.category;
      const currentCategories = state.selectedCategories;
      const isCategorySelected = currentCategories.includes(category);
      
      let newCategories;
      if (isCategorySelected) {
        newCategories = currentCategories.filter(c => c !== category);
      } else {
        newCategories = [...currentCategories, category];
      }
      
      return {
        ...state,
        selectedCategories: newCategories
      };
    }
    
    case 'SET_ALL_CATEGORIES':
      return {
        ...state,
        selectedCategories: action.categories
      };

    case 'TOGGLE_QUIZ_TYPE': {
      const quizType = action.quizType;
      const currentQuizTypes = state.selectedQuizTypes;
      const isQuizTypeSelected = currentQuizTypes.includes(quizType);
      
      let newQuizTypes;
      if (isQuizTypeSelected) {
        if (currentQuizTypes.length > 1) {
          newQuizTypes = currentQuizTypes.filter(t => t !== quizType);
        } else {
          newQuizTypes = currentQuizTypes;
        }
      } else {
        newQuizTypes = [...currentQuizTypes, quizType];
      }
      
      return {
        ...state,
        selectedQuizTypes: newQuizTypes
      };
    }
    
    case 'SET_QUIZ_TYPES':
      return {
        ...state,
        selectedQuizTypes: action.quizTypes.length > 0 ? action.quizTypes : ['gender']
      };

    default:
      return state;
  }
}

const QuizContext = createContext<{
  state: QuizState;
  dispatch: React.Dispatch<QuizAction>;
} | null>(null);

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  useEffect(() => {
    const loadState = async () => {
      try {
        const savedState = await AsyncStorage.getItem('frenchQuizState');
        if (savedState) {
          const parsed = JSON.parse(savedState);
          // Migrate old wrongAnswers format to new format
          const migratedWrongAnswers = (parsed.wrongAnswers || []).map((w: any) => ({
            nounId: w.nounId,
            timestamp: w.timestamp,
            questionsSinceWrong: w.questionsSinceWrong ?? 0,
            correctStreak: w.correctStreak ?? 0,
          }));
          
          dispatch({ 
            type: 'LOAD_STATE', 
            loadedState: {
              bestStreak: parsed.bestStreak || 0,
              wrongAnswers: migratedWrongAnswers,
              selectedCategories: parsed.selectedCategories || [],
              selectedQuizTypes: parsed.selectedQuizTypes || ['gender']
            } 
          });
        }
      } catch (e) {
        console.error('Failed to load state', e);
      }
    };
    loadState();
  }, []);

  useEffect(() => {
    const saveState = async () => {
      try {
        await AsyncStorage.setItem('frenchQuizState', JSON.stringify({
          wrongAnswers: state.wrongAnswers,
          bestStreak: state.bestStreak,
          selectedCategories: state.selectedCategories,
          selectedQuizTypes: state.selectedQuizTypes,
        }));
      } catch (e) {
        console.error('Failed to save state', e);
      }
    };
    saveState();
  }, [state.wrongAnswers, state.bestStreak, state.selectedCategories, state.selectedQuizTypes]);

  return (
    <QuizContext.Provider value={{ state, dispatch }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}
