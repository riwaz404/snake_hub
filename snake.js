document.addEventListener('DOMContentLoaded', function() {
            // Game variables
            let gameBoard = document.getElementById('game-board');
            let scoreDisplay = document.getElementById('score');
            let highScoreDisplay = document.getElementById('high-score');
            let finalScoreDisplay = document.getElementById('final-score');
            let gameOverScreen = document.getElementById('game-over');
            let restartButton = document.getElementById('restart-button');
            let menuButton = document.getElementById('menu-button');
            let startButton = document.getElementById('start-game');
            let mainMenu = document.getElementById('main-menu');
            
            let gameActive = false;
            let snake = [];
            let frog = null;
            let direction = 'right';
            let nextDirection = 'right';
            let score = 0;
            let highScore = localStorage.getItem('snakeHighScore') || 0;
            let gameSpeed = 150;
            let wallCollision = true;
            let gameType = 'classic';
            let frogCount = parseInt(localStorage.getItem('frogCount')) || 0;
            let ownedSkins = JSON.parse(localStorage.getItem('ownedSkins')) || ['banded'];
            let currentSkin = localStorage.getItem('currentSkin') || 'banded';
            
            highScoreDisplay.textContent = `High Score: ${highScore}`;
            updateFrogCount();
            updateStore();
            
            // Initialize game options
            initOptions();
            
            function initOptions() {
                // Game type options
                document.querySelectorAll('.options .option').forEach(option => {
                    option.addEventListener('click', function() {
                        this.parentElement.querySelectorAll('.option').forEach(opt => {
                            opt.classList.remove('selected');
                        });
                        this.classList.add('selected');
                    });
                });
                
                // Snake skin selection
                document.querySelectorAll('.snake-option').forEach(option => {
                    option.addEventListener('click', function() {
                        const skin = this.dataset.skin;
                        const price = parseInt(this.dataset.price);
                        
                        if (ownedSkins.includes(skin)) {
                            // Select this skin
                            document.querySelectorAll('.snake-option').forEach(opt => {
                                opt.classList.remove('selected');
                            });
                            this.classList.add('selected');
                            currentSkin = skin;
                            localStorage.setItem('currentSkin', skin);
                        } else if (frogCount >= price) {
                            // Buy this skin
                            frogCount -= price;
                            ownedSkins.push(skin);
                            localStorage.setItem('frogCount', frogCount);
                            localStorage.setItem('ownedSkins', JSON.stringify(ownedSkins));
                            updateFrogCount();
                            updateStore();
                        }
                    });
                });
            }
            
            function updateFrogCount() {
                const scoreElement = document.getElementById('score');
                scoreElement.textContent = `Frogs: ${frogCount}`;
            }
            
            function updateStore() {
                document.querySelectorAll('.snake-option').forEach(option => {
                    const skin = option.dataset.skin;
                    const price = parseInt(option.dataset.price);
                    
                    if (ownedSkins.includes(skin)) {
                        option.classList.remove('locked');
                        option.querySelector('.price').textContent = 'Owned';
                        
                        if (skin === currentSkin) {
                            option.classList.add('selected');
                        } else {
                            option.classList.remove('selected');
                        }
                    } else {
                        option.classList.add('locked');
                        option.querySelector('.price').textContent = `${price} Frogs`;
                    }
                });
            }
            
            // Start game button
            startButton.addEventListener('click', function() {
                // Get selected options
                const selectedSpeed = document.querySelector('.options #slow.selected') ? 'slow' :
                                    document.querySelector('.options #medium.selected') ? 'medium' : 'fast';
                const wallOption = document.querySelector('.options #wall-on.selected') ? 'on' : 'off';
                const selectedGameType = document.querySelector('.options #classic.selected') ? 'classic' : 'endless';
                
                // Set game parameters
                switch(selectedSpeed) {
                    case 'slow': gameSpeed = 200; break;
                    case 'medium': gameSpeed = 150; break;
                    case 'fast': gameSpeed = 100; break;
                }
                
                wallCollision = wallOption === 'on';
                gameType = selectedGameType;
                
                // Hide menu and start game
                mainMenu.style.display = 'none';
                startGame();
            });
            
            function startGame() {
                gameActive = true;
                score = 0;
                scoreDisplay.textContent = `Score: ${score}`;
                direction = 'right';
                nextDirection = 'right';
                
                // Clear the game board
                gameBoard.innerHTML = '';
                gameOverScreen.style.display = 'none';
                
                // Create snake
                snake = [];
                for (let i = 0; i < 5; i++) {
                    let segment = document.createElement('div');
                    segment.classList.add('snake');
                    segment.style.left = (100 - i * 20) + 'px';
                    segment.style.top = '200px';
                    
                    if (i === 0) {
                        segment.classList.add('snake-head');
                    } else {
                        segment.classList.add('snake-body');
                    }
                    
                    gameBoard.appendChild(segment);
                    snake.push(segment);
                }
                
                // Add skin class
                gameBoard.querySelectorAll('.snake').forEach(segment => {
                    segment.classList.add(currentSkin + '-snake');
                });
                
                // Create first frog
                createFrog();
                
                // Start game loop
                gameLoop = setInterval(moveSnake, gameSpeed);
                
                // Add keyboard controls
                window.addEventListener('keydown', changeDirection);
            }
            
            function createFrog() {
                if (frog) {
                    gameBoard.removeChild(frog);
                }
                
                frog = document.createElement('div');
                frog.classList.add('frog');
                
                // Random position
                let x = Math.floor(Math.random() * (gameBoard.offsetWidth / 20)) * 20;
                let y = Math.floor(Math.random() * (gameBoard.offsetHeight / 20)) * 20;
                
                frog.style.left = x + 'px';
                frog.style.top = y + 'px';
                
                gameBoard.appendChild(frog);
            }
            
            function moveSnake() {
                if (!gameActive) return;
                
                direction = nextDirection;
                
                // Get head position
                let head = snake[0];
                let headX = parseInt(head.style.left);
                let headY = parseInt(head.style.top);
                
                // Calculate new head position based on direction
                switch(direction) {
                    case 'up': headY -= 20; break;
                    case 'down': headY += 20; break;
                    case 'left': headX -= 20; break;
                    case 'right': headX += 20; break;
                }
                
                // Check for wall collisions
                if (wallCollision) {
                    if (headX < 0 || headX >= gameBoard.offsetWidth || 
                        headY < 0 || headY >= gameBoard.offsetHeight) {
                        gameOver();
                        return;
                    }
                } else {
                    // Wrap around
                    if (headX < 0) headX = gameBoard.offsetWidth - 20;
                    if (headX >= gameBoard.offsetWidth) headX = 0;
                    if (headY < 0) headY = gameBoard.offsetHeight - 20;
                    if (headY >= gameBoard.offsetHeight) headY = 0;
                }
                
                // Check for self collision
                for (let i = 1; i < snake.length; i++) {
                    let segment = snake[i];
                    if (headX === parseInt(segment.style.left) && headY === parseInt(segment.style.top)) {
                        gameOver();
                        return;
                    }
                }
                
                // Check for frog collision
                if (frog && headX === parseInt(frog.style.left) && headY === parseInt(frog.style.top)) {
                    // Increase score
                    score++;
                    frogCount++;
                    scoreDisplay.textContent = `Score: ${score}`;
                    updateFrogCount();
                    localStorage.setItem('frogCount', frogCount);
                    
                    // Create new segment
                    let newSegment = document.createElement('div');
                    newSegment.classList.add('snake');
                    newSegment.classList.add('snake-body');
                    newSegment.classList.add(currentSkin + '-snake');
                    newSegment.style.left = snake[snake.length - 1].style.left;
                    newSegment.style.top = snake[snake.length - 1].style.top;
                    gameBoard.appendChild(newSegment);
                    snake.push(newSegment);
                    
                    // Create new frog
                    createFrog();
                }
                
                // Move snake body
                for (let i = snake.length - 1; i > 0; i--) {
                    snake[i].style.left = snake[i - 1].style.left;
                    snake[i].style.top = snake[i - 1].style.top;
                }
                
                // Move head
                head.style.left = headX + 'px';
                head.style.top = headY + 'px';
            }
            
            function changeDirection(e) {
                switch(e.key) {
                    case 'ArrowUp':
                        if (direction !== 'down') nextDirection = 'up';
                        break;
                    case 'ArrowDown':
                        if (direction !== 'up') nextDirection = 'down';
                        break;
                    case 'ArrowLeft':
                        if (direction !== 'right') nextDirection = 'left';
                        break;
                    case 'ArrowRight':
                        if (direction !== 'left') nextDirection = 'right';
                        break;
                }
            }
            
            function gameOver() {
                gameActive = false;
                clearInterval(gameLoop);
                
                // Update high score if needed
                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('snakeHighScore', highScore);
                    highScoreDisplay.textContent = `High Score: ${highScore}`;
                }
                
                // Show game over screen
                finalScoreDisplay.textContent = `Your score: ${score} | High score: ${highScore}`;
                gameOverScreen.style.display = 'flex';
                
                // Remove event listener
                window.removeEventListener('keydown', changeDirection);
            }
            
            // Restart button
            restartButton.addEventListener('click', function() {
                startGame();
            });
            
            // Menu button
            menuButton.addEventListener('click', function() {
                gameOverScreen.style.display = 'none';
                mainMenu.style.display = 'block';
            });
        });