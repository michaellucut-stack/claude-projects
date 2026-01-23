// Board configuration: 8 columns x 20 rows (17 visible + 3 hidden)
const COLS = 8;
const ROWS = 20;
const VISIBLE_ROWS = 17;
const HIDDEN_ROWS = ROWS - VISIBLE_ROWS;

class Board {
    constructor() {
        this.grid = this.createEmptyGrid();
    }

    createEmptyGrid() {
        return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    }

    reset() {
        this.grid = this.createEmptyGrid();
    }

    // Check if a piece position is valid
    isValidPosition(piece, offsetX = 0, offsetY = 0) {
        const shape = piece.shape;
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const newX = piece.x + col + offsetX;
                    const newY = piece.y + row + offsetY;

                    // Check boundaries
                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return false;
                    }

                    // Check collision with placed pieces (only if within grid)
                    if (newY >= 0 && this.grid[newY][newX]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    // Check if rotation is valid, with wall kick attempts
    isValidRotation(piece, newRotation) {
        const testPiece = piece.clone();
        testPiece.rotation = newRotation;
        testPiece.shape = testPiece.getShape(newRotation);

        // Wall kick offsets to try
        const kicks = [
            [0, 0],   // No offset
            [-1, 0],  // Left
            [1, 0],   // Right
            [0, -1],  // Up
            [-2, 0],  // Far left (for I piece)
            [2, 0],   // Far right (for I piece)
        ];

        for (const [dx, dy] of kicks) {
            if (this.isValidPosition(testPiece, dx, dy)) {
                return { valid: true, kickX: dx, kickY: dy };
            }
        }
        return { valid: false };
    }

    // Lock piece into the grid
    lockPiece(piece) {
        const shape = piece.shape;
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const y = piece.y + row;
                    const x = piece.x + col;
                    if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
                        this.grid[y][x] = piece.color;
                    }
                }
            }
        }
    }

    // Clear completed lines and return count
    clearLines() {
        let linesCleared = 0;
        const newGrid = [];

        // Check each row from bottom to top
        for (let row = ROWS - 1; row >= 0; row--) {
            if (this.grid[row].every(cell => cell !== null)) {
                linesCleared++;
            } else {
                newGrid.unshift(this.grid[row]);
            }
        }

        // Add empty rows at the top
        while (newGrid.length < ROWS) {
            newGrid.unshift(Array(COLS).fill(null));
        }

        this.grid = newGrid;
        return linesCleared;
    }

    // Get ghost piece Y position (where piece would land)
    getGhostY(piece) {
        let ghostY = piece.y;
        while (this.isValidPosition(piece, 0, ghostY - piece.y + 1)) {
            ghostY++;
        }
        return ghostY;
    }

    // Check if game is over (pieces in hidden rows)
    isGameOver() {
        for (let row = 0; row < HIDDEN_ROWS; row++) {
            if (this.grid[row].some(cell => cell !== null)) {
                return true;
            }
        }
        return false;
    }
}
