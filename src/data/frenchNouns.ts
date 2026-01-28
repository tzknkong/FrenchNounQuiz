import nounsData from '../../assets/images/french_nouns_2000.json';

export interface FrenchNoun {
  id: string;
  french: string;
  english: string;
  gender: 'masculine' | 'feminine';
  number: 'singular' | 'plural';
  category: string;
}

export type QuizType = 'gender' | 'frenchToEnglish' | 'englishToFrench';

// Interface for wrong answer tracking (simplified version to avoid circular import)
export interface WrongAnswerInfo {
  nounId: string;
  questionsSinceWrong: number;
  correctStreak: number;
}

// Parse gender from the JSON format to our simplified format
function parseGender(genderStr: string): 'masculine' | 'feminine' {
  const lower = genderStr.toLowerCase();
  if (lower.includes('feminine')) {
    return 'feminine';
  }
  return 'masculine';
}

// Parse number from the JSON format
function parseNumber(numberStr: string): 'singular' | 'plural' {
  const lower = numberStr.toLowerCase();
  if (lower.includes('plural')) {
    return 'plural';
  }
  return 'singular';
}

// Transform JSON data to FrenchNoun format
export const frenchNouns: FrenchNoun[] = nounsData.map((item: any) => ({
  id: item.id,
  french: item.french,
  english: item.english,
  gender: parseGender(item.gender),
  number: parseNumber(item.number),
  category: item.category || 'unknown',
}));

export interface QuizQuestion {
  noun: FrenchNoun;
  questionType: 'gender' | 'number' | 'both' | 'frenchToEnglish' | 'englishToFrench';
  options: string[];
  correctAnswer: string;
  displayWord: string;
  isReviewQuestion: boolean; // Flag to indicate this is a review of a wrong answer
}

export function getUniqueCategories(): string[] {
  const categories = new Set(frenchNouns.map(noun => noun.category));
  return Array.from(categories).sort();
}

// Get random wrong options for translation questions
function getRandomWrongOptions(correctNoun: FrenchNoun, field: 'french' | 'english', count: number): string[] {
  const wrongOptions: string[] = [];
  const usedIds = new Set<string>([correctNoun.id]);
  
  while (wrongOptions.length < count) {
    const randomNoun = frenchNouns[Math.floor(Math.random() * frenchNouns.length)];
    if (!usedIds.has(randomNoun.id)) {
      usedIds.add(randomNoun.id);
      wrongOptions.push(randomNoun[field]);
    }
  }
  
  return wrongOptions;
}

// Shuffle array helper
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function generateQuizQuestion(
  noun?: FrenchNoun, 
  selectedCategories: string[] = [],
  quizTypes: QuizType[] = ['gender'],
  wrongAnswers: WrongAnswerInfo[] = []
): QuizQuestion {
  let isReviewQuestion = false;
  
  // Check for wrong answers due for review (questionsSinceWrong >= 20)
  // These MUST appear - user has waited long enough
  if (!noun && wrongAnswers.length > 0) {
    const dueForReview = wrongAnswers.filter(w => w.questionsSinceWrong >= 20);
    if (dueForReview.length > 0) {
      // Pick the one that's been waiting longest
      const toReview = dueForReview.sort((a, b) => b.questionsSinceWrong - a.questionsSinceWrong)[0];
      const reviewNoun = frenchNouns.find(n => n.id === toReview.nounId);
      if (reviewNoun) {
        noun = reviewNoun;
        isReviewQuestion = true;
      }
    }
  }
  
  // 30% chance to pick from wrong answers that have waited 10+ questions
  // This provides random reinforcement before the forced 20-question mark
  if (!noun && wrongAnswers.length > 0) {
    const eligibleForReview = wrongAnswers.filter(w => w.questionsSinceWrong >= 10);
    if (eligibleForReview.length > 0 && Math.random() < 0.3) {
      const randomWrong = eligibleForReview[Math.floor(Math.random() * eligibleForReview.length)];
      const reviewNoun = frenchNouns.find(n => n.id === randomWrong.nounId);
      if (reviewNoun) {
        noun = reviewNoun;
        isReviewQuestion = true;
      }
    }
  }

  // If no review noun selected, pick from the regular pool
  if (!noun) {
    let pool = frenchNouns;
    if (selectedCategories.length > 0) {
      pool = frenchNouns.filter(n => selectedCategories.includes(n.category));
    }
    
    // Fallback to all nouns if filtering results in empty list
    if (pool.length === 0) {
      pool = frenchNouns;
    }
    
    noun = pool[Math.floor(Math.random() * pool.length)];
  }

  // Select quiz type from enabled types
  const activeQuizTypes = quizTypes.length > 0 ? quizTypes : ['gender'];
  const selectedQuizType = activeQuizTypes[Math.floor(Math.random() * activeQuizTypes.length)];
  
  let options: string[] = [];
  let correctAnswer: string = '';
  let displayWord: string = '';
  let questionType: 'gender' | 'number' | 'both' | 'frenchToEnglish' | 'englishToFrench';
  
  switch (selectedQuizType) {
    case 'gender':
      // Randomly choose between gender, number, or both
      const genderSubTypes: ('gender' | 'number' | 'both')[] = ['gender', 'number', 'both'];
      questionType = genderSubTypes[Math.floor(Math.random() * genderSubTypes.length)];
      displayWord = noun.french;
      
      if (questionType === 'gender') {
        options = ['masculine', 'feminine'];
        correctAnswer = noun.gender;
      } else if (questionType === 'number') {
        options = ['singular', 'plural'];
        correctAnswer = noun.number;
      } else {
        options = [
          'masculine singular',
          'masculine plural', 
          'feminine singular',
          'feminine plural'
        ];
        correctAnswer = `${noun.gender} ${noun.number}`;
      }
      break;
      
    case 'frenchToEnglish':
      questionType = 'frenchToEnglish';
      displayWord = noun.french;
      correctAnswer = noun.english;
      const wrongEnglish = getRandomWrongOptions(noun, 'english', 3);
      options = shuffleArray([correctAnswer, ...wrongEnglish]);
      break;
      
    case 'englishToFrench':
      questionType = 'englishToFrench';
      displayWord = noun.english;
      correctAnswer = noun.french;
      const wrongFrench = getRandomWrongOptions(noun, 'french', 3);
      options = shuffleArray([correctAnswer, ...wrongFrench]);
      break;
      
    default:
      questionType = 'gender';
      displayWord = noun.french;
      options = ['masculine', 'feminine'];
      correctAnswer = noun.gender;
  }
  
  return {
    noun,
    questionType,
    options,
    correctAnswer,
    displayWord,
    isReviewQuestion
  };
}

export function generateReviewQuestion(wrongNounIds: string[], quizTypes: QuizType[] = ['gender']): QuizQuestion {
  // Filter nouns to find the ones in the wrongNounIds list
  const reviewNouns = frenchNouns.filter(noun => wrongNounIds.includes(noun.id));
  
  // If no matching nouns found, fall back to random
  if (reviewNouns.length === 0) {
    return generateQuizQuestion(undefined, [], quizTypes, []);
  }

  // Pick a random noun from the review list
  const randomNoun = reviewNouns[Math.floor(Math.random() * reviewNouns.length)];
  const question = generateQuizQuestion(randomNoun, [], quizTypes, []);
  return { ...question, isReviewQuestion: true };
}
