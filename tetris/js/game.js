// Main game controller
class Game {
    constructor() {
        this.board = new Board();
        this.renderer = new Renderer();
        this.bag = new PieceBag();

        this.currentPiece = null;
        this.holdPiece = null;
        this.canHold = true;
        this.nextPieces = [];

        this.score = 0;
        this.level = 1;
        this.lines = 0;

        this.isRunning = false;
        this.isPaused = false;
        this.isGameOver = false;

        this.dropInterval = 1000;
        this.lastDrop = 0;
        this.animationId = null;

        this.init();
    }

    init() {
        // Setup event listeners for overlays
        document.getElementById('start-btn').addEventListener('click', () => this.start());
        document.getElementById('restart-btn').addEventListener('click', () => this.restart());
        document.getElementById('resume-btn').addEventListener('click', () => this.resume());

        // Initialize input handler
        this.input = new InputHandler(this);

        // Handle window resize
        window.addEventListener('resize', () => {
            this.renderer.resize();
            if (this.isRunning) this.render();
        });

        // Fill next pieces queue
        for (let i = 0; i < 3; i++) {
            this.nextPieces.push(this.bag.next());
        }

        this.renderer.drawNextPieces(this.nextPieces);
    }

    start() {
        sound.init();
        document.getElementById('start-overlay').classList.add('hidden');
        this.isRunning = true;
        this.spawnPiece();
        this.lastDrop = performance.now();
        this.gameLoop();
    }

    restart() {
        this.board.reset();
        this.bag = new PieceBag();
        this.currentPiece = null;
        this.holdPiece = null;
        this.canHold = true;
        this.nextPieces = [];

        for (let i = 0; i < 3; i++) {
            this.nextPieces.push(this.bag.next());
        }

        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.updateUI();

        this.isGameOver = false;
        this.isPaused = false;

        document.getElementById('game-over-overlay').classList.add('hidden');
        this.renderer.drawHoldPiece(null);
        this.renderer.drawNextPieces(this.nextPieces);

        this.isRunning = true;
        this.spawnPiece();
        this.lastDrop = performance.now();
        this.gameLoop();
    }

    pause() {
        if (!this.isRunning || this.isGameOver) return;
        this.isPaused = true;
        document.getElementById('pause-overlay').classList.remove('hidden');
        cancelAnimationFrame(this.animationId);
    }

    resume() {
        if (!this.isPaused) return;
        this.isPaused = false;
        document.getElementById('pause-overlay').classList.add('hidden');
        this.lastDrop = performance.now();
        this.gameLoop();
    }

    spawnPiece() {
        const type = this.nextPieces.shift();
        this.nextPieces.push(this.bag.next());
        this.currentPiece = new Tetromino(type);
        this.canHold = true;

        this.renderer.drawNextPieces(this.nextPieces);

        // Check if spawn position is valid
        if (!this.board.isValidPosition(this.currentPiece)) {
            this.gameOver();
        }
    }

    gameLoop(timestamp = performance.now()) {
        if (!this.isRunning || this.isPaused || this.isGameOver) return;

        // Auto drop
        if (timestamp - this.lastDrop > this.dropInterval) {
            this.moveDown();
            this.lastDrop = timestamp;
        }

        this.render();
        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    render() {
        this.renderer.clear();
        this.renderer.drawBoard(this.board);

        if (this.currentPiece) {
            const ghostY = this.board.getGhostY(this.currentPiece);
            this.renderer.drawPiece(this.currentPiece, ghostY);
        }
    }

    moveLeft() {
        if (!this.currentPiece) return;
        if (this.board.isValidPosition(this.currentPiece, -1, 0)) {
            this.currentPiece.x--;
            sound.move();
        }
    }

    moveRight() {
        if (!this.currentPiece) return;
        if (this.board.isValidPosition(this.currentPiece, 1, 0)) {
            this.currentPiece.x++;
            sound.move();
        }
    }

    moveDown() {
        if (!this.currentPiece) return;
        if (this.board.isValidPosition(this.currentPiece, 0, 1)) {
            this.currentPiece.y++;
            return true;
        } else {
            this.lockPiece();
            return false;
        }
    }

    softDrop() {
        if (this.moveDown()) {
            this.score += 1;
            this.updateUI();
            sound.softDrop();
        }
    }

    hardDrop() {
        if (!this.currentPiece) return;
        let dropDistance = 0;
        while (this.board.isValidPosition(this.currentPiece, 0, 1)) {
            this.currentPiece.y++;
            dropDistance++;
        }
        this.score += dropDistance * 2;
        this.updateUI();
        sound.hardDrop();
        this.lockPiece();
    }

    rotate() {
        if (!this.currentPiece) return;
        const newRotation = (this.currentPiece.rotation + 1) % 4;
        const result = this.board.isValidRotation(this.currentPiece, newRotation);

        if (result.valid) {
            this.currentPiece.rotation = newRotation;
            this.currentPiece.shape = this.currentPiece.getShape();
            this.currentPiece.x += result.kickX;
            this.currentPiece.y += result.kickY;
            sound.rotate();
        }
    }

    hold() {
        if (!this.currentPiece || !this.canHold) return;

        sound.hold();
        const currentType = this.currentPiece.type;

        if (this.holdPiece) {
            this.currentPiece = new Tetromino(this.holdPiece.type);
        } else {
            this.spawnPiece();
        }

        this.holdPiece = new Tetromino(currentType);
        this.canHold = false;
        this.renderer.drawHoldPiece(this.holdPiece);
    }

    lockPiece() {
        this.board.lockPiece(this.currentPiece);
        sound.lock();

        // Check for line clears
        const clearedLines = this.board.clearLines();
        if (clearedLines > 0) {
            this.addLineScore(clearedLines);
            sound.lineClear(clearedLines);
        }

        // Check for game over
        if (this.board.isGameOver()) {
            this.gameOver();
            return;
        }

        this.spawnPiece();
    }

    addLineScore(lines) {
        const points = [0, 100, 300, 500, 800];
        this.score += points[lines] * this.level;
        this.lines += lines;

        // Level up every 10 lines
        const newLevel = Math.floor(this.lines / 10) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            sound.levelUp();
        }

        this.updateUI();
    }

    updateUI() {
        document.getElementById('score').textContent = this.score.toLocaleString();
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
    }

    gameOver() {
        this.isRunning = false;
        this.isGameOver = true;
        cancelAnimationFrame(this.animationId);

        sound.gameOver();
        storage.setHighScore(this.score);
        storage.updateStats(this.score, this.lines, this.level);

        document.getElementById('final-score').textContent = this.score.toLocaleString();
        document.getElementById('game-over-overlay').classList.remove('hidden');
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
