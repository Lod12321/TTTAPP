# Timed Typing Test App 

## Links
Github Link: https://github.com/Lod12321/TTTAPP.git
Live Link to pages: https://lod12321.github.io/TTTAPP/

## Overview

A real-time typing test that validates user input against reference text with immediate visual feedback. This project focuses on two core features: **real-time accuracy validation** using `.substring()` and **event listener strategy** for responsive keyboard input handling.

---

## Project Requirements

### Core Functionality (Must Have)
- ✓ **Timer:** MM:SS:HH format, starts on first keystroke
- ✓ **Input Validation:** Compare user input with origin text using `.substring()`
- ✓ **Event Listeners:** `input` event for keyboard, `click` for reset button
- ✓ **Reset Logic:** Clear textarea, reset timer, reset visual state

### Advanced Features (Full Credit)
- ✓ **Visual Feedback:** Blue (correct) → Red (typo) → Green (complete)
- ✓ **LocalStorage:** Save & display top 3 fastest scores
- ✓ **Random Paragraphs:** Array of 5+ texts, random selection on reset
- ✓ **Performance Metrics:** WPM calculation & error counter

See `Timed_Typing_Test.md` for complete grading rubric.

---

## 1. Accuracy Algorithm

### How It Works

The `.substring()` method extracts a portion of the origin text matching the user's input length, then compares them character-by-character for real-time validation.

```javascript
originText.substring(0, userInput.length)
```

This approach is efficient because it only compares the relevant portion of text, not loops through every character.

### Implementation Steps

#### Step 1: Extract Expected Text
```javascript
const userInput = testArea.value;        
const expectedText = originText.substring(0, userInput.length);
```

#### Step 2: Compare and Provide Visual Feedback
```javascript
function checkAccuracy() {
    const userInput = testArea.value;
    const expectedText = originText.substring(0, userInput.length);
    
    // Full match = test complete
    if (userInput === originText && userInput.length > 0) {
        testWrapper.style.borderColor = "green";
        timerActive = false;
        return;
    }
    
    // Partial match = typing correctly
    if (userInput === expectedText) {
        testWrapper.style.borderColor = "blue";
    } 
    // Mismatch = typo detected
    else {
        testWrapper.style.borderColor = "red";
    }
}
```

#### Step 3: Visual Feedback States

| State | Condition | Border Color |
|-------|-----------|--------------|
| Typing Correctly | `userInput === expectedText` | **Blue** |
| Typo Detected | `userInput !== expectedText` | **Red** |
| Test Complete | `userInput === originText` | **Green** |

### Example
```
Origin: "The quick brown"
User types: "The quick bro"
Expected: originText.substring(0, 13) = "The quick bro"
Result: Match ✓ (Blue)

User types: "The quick brn" (missing 'o')
Expected: originText.substring(0, 13) = "The quick bro"
Result: Mismatch ✗ (Red)
```

---

## 2. Event Listener Strategy

### Why `input` Event?

The **`input` event** is superior to `keydown`/`keyup` because it captures **all** input methods (keyboard, paste, drag-drop), whereas `keydown`/`keyup` only catch keyboard events.

**Problem with event handlers:** Only one handler can exist per event.
```javascript
//  Second handler overwrites the first
testArea.onkeyup = firstFunction;
testArea.onkeyup = secondFunction;  // firstFunction is gone!
```

**Solution: Multiple event listeners**
```javascript
//  Both functions execute
testArea.addEventListener('input', firstFunction);
testArea.addEventListener('input', secondFunction);
```

### Implementation Steps

#### Step 1: Attach Primary Listener for Accuracy Check
```javascript
testArea.addEventListener('input', function(event) {
    if (!timerStarted) {
        startTimer();
        timerStarted = true;
    }
    checkAccuracy();
});
```

#### Step 2: Attach Reset Button Listener
```javascript
resetButton.addEventListener('click', resetTest);
```

#### Step 3: Multiple Listeners on Same Event (If Needed)
You can attach multiple listeners to the same event—both will execute:
```javascript
// Listener 1: Check typing accuracy
testArea.addEventListener('input', function(event) {
    checkAccuracy();
});

// Listener 2: Update timer
testArea.addEventListener('input', function(event) {
    updateTimer();
});

// Listener 3: Calculate WPM
testArea.addEventListener('input', function(event) {
    calculateWPM();
});

// All three functions run on each keystroke
```

#### Step 4: Passing Custom Arguments with Event Object
When you need both the event object AND custom parameters:
```javascript
testArea.addEventListener('input', function(e) {
    checkAccuracy(e, originText);  // Pass event + custom argument
});

function checkAccuracy(event, referenceText) {
    const userInput = event.target.value;
    const expected = referenceText.substring(0, userInput.length);
    
    if (userInput === expected) {
        event.target.parentElement.style.borderColor = "blue";
    }
}
```

---

## Complete Implementation Example

Combine both features in one cohesive setup:

```javascript
// DOM Elements
const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

// State variables
let timerStarted = false;
let timerActive = false;
let timerInterval;
let startTime = 0;
let errorCount = 0;

// 1. Set up event listeners
testArea.addEventListener('input', function(event) {
    // Start timer on first keystroke
    if (!timerStarted) {
        startTimer();
        timerStarted = true;
        startTime = Date.now();
    }
    // Check accuracy with each keystroke
    checkAccuracy();
});

resetButton.addEventListener('click', resetTest);

// 2. Accuracy check function (Core: Input Validation)
function checkAccuracy() {
    const userInput = testArea.value;
    const expectedText = originText.substring(0, userInput.length);
    
    // Test completed (Visual Feedback: Green)
    if (userInput === originText && userInput.length > 0) {
        testWrapper.style.borderColor = "green";
        timerActive = false;
        
        // Save score to localStorage (Advanced)
        const elapsedSeconds = (Date.now() - startTime) / 1000;
        saveScore(elapsedSeconds);
        
        return;
    }
    
    // Typing correctly (Visual Feedback: Blue)
    if (userInput === expectedText) {
        testWrapper.style.borderColor = "blue";
    } 
    // Typo detected (Visual Feedback: Red)
    else {
        testWrapper.style.borderColor = "red";
        errorCount++;  // Track errors (Advanced)
    }
}

// 3. Timer function (Core: Standard Timer)
function startTimer() {
    timerActive = true;
    
    timerInterval = setInterval(() => {
        if (!timerActive) {
            clearInterval(timerInterval);
            return;
        }
        
        const elapsed = Date.now() - startTime;
        theTimer.textContent = formatTime(elapsed);
    }, 10);
}

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const hundredths = Math.floor((ms % 1000) / 10);
    
    const pad = (num) => num < 10 ? `0${num}` : num;
    return `${pad(minutes)}:${pad(seconds)}:${pad(hundredths)}`;
}

// 4. Reset function (Core: Reset Logic)
function resetTest() {
    testArea.value = '';
    theTimer.textContent = '00:00:00';
    testWrapper.style.borderColor = '';
    timerStarted = false;
    timerActive = false;
    errorCount = 0;
    clearInterval(timerInterval);
    
    // Load random paragraph (Advanced: Content Randomization)
    loadRandomParagraph();
}

// ADVANCED FEATURES (for full credit)

// Random paragraphs array
const paragraphs = [
  "The quick brown fox jumps over the lazy dog.",
    "This is a quick typing test example in order to test if this code actually works.",
    "Event listeners allow you to attach multiple functions to a single event without overwriting.",
    "The substring method extracts characters between two indices without modifying the original.",
    "I am writing to apply for the Executive Assistant position with ABC Company. I have over 10 years of experience as a professional executive assistant, and my skills and experience are a perfect match for this position.",
    "Words per minute measures typing speed and accuracy in standardized tests.",
    "Proper error handling and validation are essential for robust applications.",
    "My background is in business administration and includes positions in companies that lack strong organizational structures. Thank you for your time and consideration."
];

function loadRandomParagraph() {
    const randomIndex = Math.floor(Math.random() * paragraphs.length);
    document.querySelector("#origin-text p").innerHTML = paragraphs[randomIndex];
}

// Save score and display top 3 (Advanced: LocalStorage + Performance Metrics)
function saveScore(seconds) {
    let scores = JSON.parse(localStorage.getItem('typingScores')) || [];
    const wpm = calculateWPM(originText.length, seconds);
    
    scores.push({ wpm, time: seconds, errors: errorCount });
    scores.sort((a, b) => b.wpm - a.wpm);
    scores = scores.slice(0, 3);  // Keep top 3
    
    localStorage.setItem('typingScores', JSON.stringify(scores));
    displayTopScores();
}

// Calculate WPM (Advanced: Performance Metrics)
function calculateWPM(charCount, seconds) {
    const minutes = seconds / 60;
    const words = charCount / 5;  // Standard: 5 chars = 1 word
    return Math.round(words / minutes);
}

function displayTopScores() {
    let scores = JSON.parse(localStorage.getItem('typingScores')) || [];
    // Update UI with scores (create a display element if needed)
    console.log('Top Scores:', scores);
}
```

---

## Key Concepts

### Core Features
- **`.substring()`** enables efficient real-time character validation without loops
- **`.addEventListener()`** allows multiple listeners on the same event (unlike event handlers)
- **`input` event** captures all input methods, not just keyboard
- **Event object** can be passed through function calls for flexible control

### Advanced Features
- **Visual States:** Border colors provide real-time feedback (Blue → Red → Green)
- **LocalStorage API:** Persists top scores across browser sessions
- **WPM Calculation:** `(Total Characters / 5) / (Total Seconds / 60)`
- **Random Content:** Array of paragraphs loaded on reset
- **Error Tracking:** Count typos during each session

---
