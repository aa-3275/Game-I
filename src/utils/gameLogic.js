/**
 * Game Logic Utility
 */

// Generate a random integer between min and max (inclusive)
export const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Shuffle array
export const shuffle = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Generate factors of a number
const getFactors = (num) => {
  const factors = [];
  for (let i = 1; i <= num; i++) {
    if (num % i === 0) factors.push(i);
  }
  return factors;
};

// Generate multiples of a number up to a limit (e.g., 10th multiple)
const getMultiples = (num, count = 10) => {
  const multiples = [];
  for (let i = 1; i <= count; i++) {
    multiples.push(num * i);
  }
  return multiples;
};

export const generateQuestion = (level = 1) => {
    // Determine Difficulty Tier
    let difficulty = 'EASY';
    if (level > 20) difficulty = 'HARD';
    else if (level > 10) difficulty = 'MEDIUM';

    // Difficulty Settings
    const config = {
      EASY: {
        multiples: { min: 2, max: 5, maxMult: 50 },
        factors: { min: 6, max: 30 }
      },
      MEDIUM: {
        multiples: { min: 6, max: 12, maxMult: 100 },
        factors: { min: 20, max: 60 }
      },
      HARD: {
        multiples: { min: 10, max: 20, maxMult: 150 },
        factors: { min: 50, max: 100 }
      }
    };

    const settings = config[difficulty];

    // Question Type Logic
    // Level 1: Multiples, Level 2: Factors, Level 3: Multiples, etc.
    // Odd = Multiple, Even = Factor
    const type = level % 2 !== 0 ? 'MULTIPLE' : 'FACTOR';
    
    let targetNumber;
    let correctAnswers = [];
    let distractors = [];
    const totalGridSize = 25; // 5x5 Grid
    let patternText = "";
    
    if (type === 'FACTOR') {
      // Factors Logic
      // Try to find a number with enough factors
      let valid = false;
      let safetyBreak = 0;
      
      while(!valid && safetyBreak < 50) {
          safetyBreak++;
          targetNumber = randomInt(settings.factors.min, settings.factors.max);
          const allFactors = getFactors(targetNumber);
          
          if(allFactors.length >= 3) { // Ensure at least a few factors exist
              valid = true;
              const numCorrect = Math.min(8, allFactors.length);
              correctAnswers = shuffle(allFactors).slice(0, numCorrect);
              correctAnswers.sort((a,b) => a-b);
          }
      }
      patternText = `Factors of ${targetNumber} can divide it evenly!`;

      // Generate distractors
      const allFactors = getFactors(targetNumber); // Recalculate full list for check
      while (distractors.length < totalGridSize - correctAnswers.length) {
        const r = randomInt(1, settings.factors.max + 20);
        if (!allFactors.includes(r) && !distractors.includes(r)) {
          distractors.push(r);
        }
      }
      
    } else {
      // Multiples Logic
      targetNumber = randomInt(settings.multiples.min, settings.multiples.max);
      
      const allMultiples = getMultiples(targetNumber, 15); 
      // Filter multiples to strictly stay within difficulty range for visual simplicity
      const validMultiples = allMultiples.filter(m => m <= settings.multiples.maxMult);
      
      let numCorrect = Math.min(8, validMultiples.length);
      // For EASY levels, keep it very simple (maybe fewer items?) - But user wants 8.
      // We'll stick to 8 or max available.
      
      correctAnswers = validMultiples.slice(0, numCorrect);
      
      patternText = `Add ${targetNumber} each time: ${correctAnswers.slice(0,3).join(', ')}...`;

      // Generate distractors
      while (distractors.length < totalGridSize - correctAnswers.length) {
        const r = randomInt(1, settings.multiples.maxMult);
        if (r % targetNumber !== 0 && !distractors.includes(r)) {
          distractors.push(r);
        }
      }
    }
  
    // Combine and shuffle for the grid
    const gridData = shuffle([...correctAnswers, ...distractors]).map((val, index) => ({
      id: index, // Grid Position ID 0-24
      value: val,
      isCorrect: correctAnswers.includes(val)
    }));
    
    // We return 'correctValues' as a SORTED array.
    // This allows the drawing logic to know: "If I have found {3, 9}, I should draw a line from 3 to 9 because 6 is missing".
    // OR, we only draw lines between *Found* nodes that are *consecutive* in the sequence.
    // The prompt says: "As each correct multiple is tapped, a glowing line automatically draws itself from the previous multiple to the new one".
    // Ideally, we want the global sequence.
    
    return {
      type,
      target: targetNumber,
      gridObj: gridData,
      totalCorrect: correctAnswers.length,
      correctValues: correctAnswers, // This is SORTED [3, 6, 9, 12...]
      patternText
    };
  };
