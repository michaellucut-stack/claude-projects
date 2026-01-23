// Tetromino definitions
// Each piece has 4 rotation states (0, 90, 180, 270 degrees)

const TETROMINOS = {
    I: {
        color: '#00d4ff',
        shapes: [
            [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]],
            [[0,0,1,0], [0,0,1,0], [0,0,1,0], [0,0,1,0]],
            [[0,0,0,0], [0,0,0,0], [1,1,1,1], [0,0,0,0]],
            [[0,1,0,0], [0,1,0,0], [0,1,0,0], [0,1,0,0]]
        ]
    },
    O: {
        color: '#ffd000',
        shapes: [
            [[1,1], [1,1]],
            [[1,1], [1,1]],
            [[1,1], [1,1]],
            [[1,1], [1,1]]
        ]
    },
    T: {
        color: '#a855f7',
        shapes: [
            [[0,1,0], [1,1,1], [0,0,0]],
            [[0,1,0], [0,1,1], [0,1,0]],
            [[0,0,0], [1,1,1], [0,1,0]],
            [[0,1,0], [1,1,0], [0,1,0]]
        ]
    },
    S: {
        color: '#22c55e',
        shapes: [
            [[0,1,1], [1,1,0], [0,0,0]],
            [[0,1,0], [0,1,1], [0,0,1]],
            [[0,0,0], [0,1,1], [1,1,0]],
            [[1,0,0], [1,1,0], [0,1,0]]
        ]
    },
    Z: {
        color: '#ef4444',
        shapes: [
            [[1,1,0], [0,1,1], [0,0,0]],
            [[0,0,1], [0,1,1], [0,1,0]],
            [[0,0,0], [1,1,0], [0,1,1]],
            [[0,1,0], [1,1,0], [1,0,0]]
        ]
    },
    J: {
        color: '#3b82f6',
        shapes: [
            [[1,0,0], [1,1,1], [0,0,0]],
            [[0,1,1], [0,1,0], [0,1,0]],
            [[0,0,0], [1,1,1], [0,0,1]],
            [[0,1,0], [0,1,0], [1,1,0]]
        ]
    },
    L: {
        color: '#f97316',
        shapes: [
            [[0,0,1], [1,1,1], [0,0,0]],
            [[0,1,0], [0,1,0], [0,1,1]],
            [[0,0,0], [1,1,1], [1,0,0]],
            [[1,1,0], [0,1,0], [0,1,0]]
        ]
    }
};

const PIECE_TYPES = Object.keys(TETROMINOS);

class Tetromino {
    constructor(type) {
        this.type = type;
        this.color = TETROMINOS[type].color;
        this.rotation = 0;
        this.shape = TETROMINOS[type].shapes[0];

        // Starting position (centered at top)
        this.x = Math.floor((8 - this.shape[0].length) / 2);
        this.y = 0;
    }

    getShape(rotation = this.rotation) {
        return TETROMINOS[this.type].shapes[rotation];
    }

    rotate(direction = 1) {
        this.rotation = (this.rotation + direction + 4) % 4;
        this.shape = this.getShape();
    }

    clone() {
        const piece = new Tetromino(this.type);
        piece.rotation = this.rotation;
        piece.shape = this.getShape();
        piece.x = this.x;
        piece.y = this.y;
        return piece;
    }
}

// 7-bag randomizer for fair piece distribution
class PieceBag {
    constructor() {
        this.bag = [];
        this.refill();
    }

    refill() {
        this.bag = [...PIECE_TYPES];
        // Fisher-Yates shuffle
        for (let i = this.bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
        }
    }

    next() {
        if (this.bag.length === 0) {
            this.refill();
        }
        return this.bag.pop();
    }
}
