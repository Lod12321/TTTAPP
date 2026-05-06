// DOM ELEMENTS
const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

// STATE VARIABLES
let timerStarted = false;
let timerActive = false;
let timerInterval;
let startTime = 0;
let errorCount = 0;
let currentOriginText = originTextElement.innerHTML;

// RANDOM PARAGRAPHS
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

// Helper function: Add leading zero
function padZero(num) {
    return num < 10 ? `0${num}` : num;
}

// Format time in MM:SS:HH format
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const hundredths = Math.floor((ms % 1000) / 10);
    
    return `${padZero(minutes)}:${padZero(seconds)}:${padZero(hundredths)}`;
}

// Start timer on first keystroke
function startTimer() {
    timerActive = true;
    startTime = Date.now();
    
    timerInterval = setInterval(() => {
        if (!timerActive) {
            clearInterval(timerInterval);
            return;
        }
        
        const elapsed = Date.now() - startTime;
        theTimer.textContent = formatTime(elapsed);
    }, 10);
}

// Check accuracy using .substring() method
function checkAccuracy() {
    const userInput = testArea.value;
    const expectedText = currentOriginText.substring(0, userInput.length);
    
    // Test complete - full match
    if (userInput === currentOriginText && userInput.length > 0) {
        testWrapper.style.borderColor = "green";
        timerActive = false;
        
        const elapsedSeconds = (Date.now() - startTime) / 1000;
        saveScore(elapsedSeconds);
        return;
    }
    
    // Typing correctly or typo detected
    if (userInput === expectedText) {
        testWrapper.style.borderColor = "blue";
    } else {
        testWrapper.style.borderColor = "red";
    }
}

// Calculate Words Per Minute
function calculateWPM(charCount, seconds) {
    if (seconds <= 0) return 0;
    const minutes = seconds / 60;
    const words = charCount / 5;
    return Math.round(words / minutes);
}

// Save score to localStorage and keep top 3
function saveScore(seconds) {
    let scores = JSON.parse(localStorage.getItem('typingScores')) || [];
    const wpm = calculateWPM(currentOriginText.length, seconds);
    
    scores.push({
        wpm: wpm,
        time: Math.round(seconds * 100) / 100,
        errors: errorCount,
        date: new Date().toLocaleDateString()
    });
    
    scores.sort((a, b) => b.wpm - a.wpm);
    scores = scores.slice(0, 3);
    
    localStorage.setItem('typingScores', JSON.stringify(scores));
    displayTopScores(scores);
}

// Display top 3 scores on page
function displayTopScores(scores) {
    let scoresDisplay = document.getElementById('top-scores');
    if (!scoresDisplay) {
        scoresDisplay = document.createElement('div');
        scoresDisplay.id = 'top-scores';
        scoresDisplay.style.marginTop = '20px';
        scoresDisplay.style.padding = '15px';
        scoresDisplay.style.backgroundColor = '#f5f5f5';
        scoresDisplay.style.borderRadius = '5px';
        document.querySelector('.main').appendChild(scoresDisplay);
    }
    
    let html = '<h3>Top 3 Scores</h3>';
    if (scores.length === 0) {
        html += '<p>No scores yet. Complete a test to see scores!</p>';
    } else {
        html += '<ul style="list-style: none; padding: 0;">';
        scores.forEach((score, index) => {
            html += `<li style="padding: 8px; border-bottom: 1px solid #ddd;">
                #${index + 1}: <strong>${score.wpm} WPM</strong> - ${score.time}s - ${score.errors} errors - ${score.date}
            </li>`;
        });
        html += '</ul>';
    }
    
    scoresDisplay.innerHTML = html;
}

// Load existing scores on page load
function loadAndDisplayScores() {
    let scores = JSON.parse(localStorage.getItem('typingScores')) || [];
    displayTopScores(scores);
}

// Load random paragraph from array
function loadRandomParagraph() {
    const randomIndex = Math.floor(Math.random() * paragraphs.length);
    currentOriginText = paragraphs[randomIndex];
    originTextElement.innerHTML = currentOriginText;
}

// Reset test to initial state
function resetTest() {
    testArea.value = '';
    theTimer.textContent = '00:00:00';
    timerStarted = false;
    timerActive = false;
    clearInterval(timerInterval);
    testWrapper.style.borderColor = '';
    errorCount = 0;
    loadRandomParagraph();
    testArea.focus();
}

// Event listeners
// input event captures all input methods (keyboard, paste, drag-drop)
testArea.addEventListener('input', function(event) {
    if (!timerStarted) {
        startTimer();
        timerStarted = true;
    }
    checkAccuracy();
});

resetButton.addEventListener('click', resetTest);

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadAndDisplayScores();
    loadRandomParagraph();
    testArea.focus();
});
