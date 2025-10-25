// Game State
const gameState = {
    currentScreen: 'start',
    raceActive: false,
    playerSpeed: 0,
    playerPosition: { x: 50, y: 80 },
    opponentPositions: [
        { x: 30, y: 60, speed: 2 },
        { x: 70, y: 40, speed: 1.8 }
    ],
    timeLeft: 120,
    raceTimer: null,
    gameLoop: null,
    currentLap: 1,
    totalLaps: 3
};

// DOM Elements
const screens = {
    start: document.getElementById('start-screen'),
    game: document.getElementById('game-screen'),
    finish: document.getElementById('finish-screen')
};

const buttons = {
    start: document.getElementById('start-btn'),
    restart: document.getElementById('restart-btn'),
    startControl: document.getElementById('start-control'),
    fast: document.getElementById('fast-btn'),
    left: document.getElementById('left-btn'),
    right: document.getElementById('right-btn'),
    stop: document.getElementById('stop-btn')
};

const gameElements = {
    timer: document.getElementById('timer'),
    speedValue: document.getElementById('speed-value'),
    lapValue: document.getElementById('lap-value'),
    playerCar: document.getElementById('player-car'),
    opponentCar1: document.getElementById('opponent-car-1'),
    opponentCar2: document.getElementById('opponent-car-2'),
    resultTitle: document.getElementById('result-title'),
    resultMessage: document.getElementById('result-message')
};

// Screen Management
function showScreen(screenName) {
    Object.values(screens).forEach(screen => {
        screen.classList.remove('active');
    });
    
    if (screens[screenName]) {
        screens[screenName].classList.add('active');
        gameState.currentScreen = screenName;
    }
    
    if (screenName === 'game') {
        initializeGame();
    }
}

// Initialize Game
function initializeGame() {
    gameState.raceActive = true;
    gameState.playerSpeed = 0;
    gameState.playerPosition = { x: 50, y: 80 };
    gameState.opponentPositions = [
        { x: 30, y: 60, speed: 2 },
        { x: 70, y: 40, speed: 1.8 }
    ];
    gameState.timeLeft = 120;
    gameState.currentLap = 1;
    
    updateCarPositions();
    updateTimerDisplay();
    updateSpeedDisplay();
    updateLapDisplay();
    
    startRaceTimer();
    startGameLoop();
    resetControlButtons();
}

// Start Race Timer
function startRaceTimer() {
    if (gameState.raceTimer) clearInterval(gameState.raceTimer);
    
    gameState.raceTimer = setInterval(() => {
        if (gameState.raceActive) {
            gameState.timeLeft--;
            updateTimerDisplay();
            
            if (gameState.timeLeft <= 0) {
                finishRace();
            }
        }
    }, 1000);
}

// Start Game Loop
function startGameLoop() {
    if (gameState.gameLoop) clearInterval(gameState.gameLoop);
    
    gameState.gameLoop = setInterval(() => {
        if (gameState.raceActive) {
            updateGame();
        }
    }, 50);
}

// Update Game State
function updateGame() {
    // Move player car forward
    if (gameState.playerSpeed > 0) {
        gameState.playerPosition.y -= gameState.playerSpeed * 0.3;
        
        // Check if player completed lap
        if (gameState.playerPosition.y <= 0) {
            gameState.playerPosition.y = 100;
            gameState.currentLap++;
            updateLapDisplay();
            
            if (gameState.currentLap > gameState.totalLaps) {
                finishRace();
                return;
            }
        }
        
        // Move opponent cars
        moveOpponentCars();
        
        // Update car positions
        updateCarPositions();
    }
}

// Move Opponent Cars
function moveOpponentCars() {
    gameState.opponentPositions.forEach((opponent, index) => {
        opponent.y -= opponent.speed * 0.3;
        
        // Reset position when they reach top
        if (opponent.y <= 0) {
            opponent.y = 100;
        }
        
        // Random lane changes
        if (Math.random() < 0.02) {
            opponent.x = Math.max(20, Math.min(80, opponent.x + (Math.random() - 0.5) * 20));
        }
    });
}

// Update Car Positions
function updateCarPositions() {
    // Player car
    gameElements.playerCar.style.left = `${gameState.playerPosition.x}%`;
    gameElements.playerCar.style.top = `${gameState.playerPosition.y}%`;
    
    // Opponent cars
    gameElements.opponentCar1.style.left = `${gameState.opponentPositions[0].x}%`;
    gameElements.opponentCar1.style.top = `${gameState.opponentPositions[0].y}%`;
    
    gameElements.opponentCar2.style.left = `${gameState.opponentPositions[1].x}%`;
    gameElements.opponentCar2.style.top = `${gameState.opponentPositions[1].y}%`;
}

// Control Functions
function startEngine() {
    if (!gameState.raceActive) return;
    
    gameState.playerSpeed = 2;
    updateSpeedDisplay();
    buttons.startControl.classList.add('active');
}

function increaseSpeed() {
    if (!gameState.raceActive) return;
    
    gameState.playerSpeed = Math.min(gameState.playerSpeed + 1, 5);
    updateSpeedDisplay();
    buttons.fast.classList.add('active');
    setTimeout(() => buttons.fast.classList.remove('active'), 200);
}

function moveLeft() {
    if (!gameState.raceActive || gameState.playerSpeed === 0) return;
    
    gameState.playerPosition.x = Math.max(20, gameState.playerPosition.x - 8);
    updateCarPositions();
    buttons.left.classList.add('active');
    setTimeout(() => buttons.left.classList.remove('active'), 200);
}

function moveRight() {
    if (!gameState.raceActive || gameState.playerSpeed === 0) return;
    
    gameState.playerPosition.x = Math.min(80, gameState.playerPosition.x + 8);
    updateCarPositions();
    buttons.right.classList.add('active');
    setTimeout(() => buttons.right.classList.remove('active'), 200);
}

function stopCar() {
    if (!gameState.raceActive) return;
    
    gameState.playerSpeed = 0;
    updateSpeedDisplay();
    buttons.stop.classList.add('active');
    setTimeout(() => buttons.stop.classList.remove('active'), 200);
}

// Update Displays
function updateTimerDisplay() {
    const minutes = Math.floor(gameState.timeLeft / 60);
    const seconds = gameState.timeLeft % 60;
    gameElements.timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (gameState.timeLeft <= 30) {
        gameElements.timer.style.color = '#ff0000';
        gameElements.timer.style.textShadow = '0 0 10px #ff0000';
        gameElements.timer.style.borderColor = '#ff0000';
    }
}

function updateSpeedDisplay() {
    gameElements.speedValue.textContent = Math.floor(gameState.playerSpeed * 20);
    gameElements.speedValue.style.color = gameState.playerSpeed > 0 ? '#00ff00' : '#ff9900';
}

function updateLapDisplay() {
    gameElements.lapValue.textContent = gameState.currentLap;
}

function resetControlButtons() {
    [buttons.startControl, buttons.fast, buttons.left, buttons.right, buttons.stop].forEach(button => {
        button.classList.remove('active');
    });
}

// Finish Race
function finishRace() {
    gameState.raceActive = false;
    
    clearInterval(gameState.raceTimer);
    clearInterval(gameState.gameLoop);
    
    const isWinner = gameState.currentLap > gameState.totalLaps;
    
    gameElements.resultTitle.textContent = isWinner ? 'VICTORY!' : 'TIME UP!';
    gameElements.resultTitle.style.color = isWinner ? '#00ff00' : '#ff9900';
    gameElements.resultMessage.textContent = isWinner 
        ? `You completed ${gameState.totalLaps} laps!` 
        : 'Try again to complete all laps!';
    
    showScreen('finish');
}

// Event Listeners
buttons.start.addEventListener('click', () => showScreen('game'));
buttons.restart.addEventListener('click', () => showScreen('game'));

// Control button event listeners
buttons.startControl.addEventListener('click', startEngine);
buttons.fast.addEventListener('click', increaseSpeed);
buttons.left.addEventListener('click', moveLeft);
buttons.right.addEventListener('click', moveRight);
buttons.stop.addEventListener('click', stopCar);

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (gameState.currentScreen !== 'game' || !gameState.raceActive) return;
    
    switch(e.key) {
        case ' ':
        case 'Enter':
            startEngine();
            break;
        case 'ArrowUp':
        case 'w':
        case 'W':
            increaseSpeed();
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            moveLeft();
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            moveRight();
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            stopCar();
            break;
    }
});

// Initialize the game
function initGame() {
    console.log('AI Car Race initialized');
    showScreen('start');
}

// Start the game when page loads
window.addEventListener('load', initGame);