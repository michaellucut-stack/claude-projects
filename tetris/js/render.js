// Renderer for game canvas
class Renderer {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.holdCanvas = document.getElementById('hold-canvas');
        this.holdCtx = this.holdCanvas.getContext('2d');
        this.nextCanvas = document.getElementById('next-canvas');
        this.nextCtx = this.nextCanvas.getContext('2d');

        this.cellSize = 30;
        this.resize();
    }

    resize() {
        // Calculate cell size based on screen
        const maxHeight = window.innerHeight - 200;
        const maxWidth = window.innerWidth - 200;

        this.cellSize = Math.min(
            Math.floor(maxHeight / VISIBLE_ROWS),
            Math.floor(maxWidth / COLS),
            35
        );
        this.cellSize = Math.max(this.cellSize, 20);

        this.canvas.width = COLS * this.cellSize;
        this.canvas.height = VISIBLE_ROWS * this.cellSize;
    }

    clear() {
        this.ctx.fillStyle = '#0f0f1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawGridLines();
    }

    drawGridLines() {
        this.ctx.strokeStyle = '#1a1a2e';
        this.ctx.lineWidth = 1;

        for (let x = 0; x <= COLS; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.cellSize, 0);
            this.ctx.lineTo(x * this.cellSize, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y <= VISIBLE_ROWS; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.cellSize);
            this.ctx.lineTo(this.canvas.width, y * this.cellSize);
            this.ctx.stroke();
        }
    }

    drawCell(x, y, color, ctx = this.ctx, size = this.cellSize, alpha = 1) {
        const padding = 1;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.fillRect(
            x * size + padding,
            y * size + padding,
            size - padding * 2,
            size - padding * 2
        );

        // Highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(
            x * size + padding,
            y * size + padding,
            size - padding * 2,
            3
        );
        ctx.fillRect(
            x * size + padding,
            y * size + padding,
            3,
            size - padding * 2
        );

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(
            x * size + padding,
            y * size + size - padding - 3,
            size - padding * 2,
            3
        );
        ctx.fillRect(
            x * size + size - padding - 3,
            y * size + padding,
            3,
            size - padding * 2
        );

        ctx.globalAlpha = 1;
    }

    drawBoard(board) {
        for (let row = HIDDEN_ROWS; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                const color = board.grid[row][col];
                if (color) {
                    this.drawCell(col, row - HIDDEN_ROWS, color);
                }
            }
        }
    }

    drawPiece(piece, ghostY = null) {
        const shape = piece.shape;

        // Draw ghost piece first
        if (ghostY !== null && ghostY !== piece.y) {
            for (let row = 0; row < shape.length; row++) {
                for (let col = 0; col < shape[row].length; col++) {
                    if (shape[row][col]) {
                        const drawY = ghostY + row - HIDDEN_ROWS;
                        if (drawY >= 0) {
                            this.drawCell(piece.x + col, drawY, piece.color, this.ctx, this.cellSize, 0.2);
                        }
                    }
                }
            }
        }

        // Draw actual piece
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const drawY = piece.y + row - HIDDEN_ROWS;
                    if (drawY >= 0) {
                        this.drawCell(piece.x + col, drawY, piece.color);
                    }
                }
            }
        }
    }

    drawHoldPiece(piece) {
        this.holdCtx.fillStyle = '#0f0f1a';
        this.holdCtx.fillRect(0, 0, this.holdCanvas.width, this.holdCanvas.height);

        if (!piece) return;

        const shape = piece.getShape(0);
        const cellSize = 20;
        const offsetX = (this.holdCanvas.width - shape[0].length * cellSize) / 2;
        const offsetY = (this.holdCanvas.height - shape.length * cellSize) / 2;

        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    this.holdCtx.fillStyle = piece.color;
                    this.holdCtx.fillRect(
                        offsetX + col * cellSize + 1,
                        offsetY + row * cellSize + 1,
                        cellSize - 2,
                        cellSize - 2
                    );
                }
            }
        }
    }

    drawNextPieces(pieces) {
        this.nextCtx.fillStyle = '#0f0f1a';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);

        const cellSize = 18;
        let yOffset = 10;

        pieces.forEach((type, index) => {
            const shape = TETROMINOS[type].shapes[0];
            const color = TETROMINOS[type].color;
            const offsetX = (this.nextCanvas.width - shape[0].length * cellSize) / 2;

            for (let row = 0; row < shape.length; row++) {
                for (let col = 0; col < shape[row].length; col++) {
                    if (shape[row][col]) {
                        this.nextCtx.fillStyle = color;
                        this.nextCtx.fillRect(
                            offsetX + col * cellSize + 1,
                            yOffset + row * cellSize + 1,
                            cellSize - 2,
                            cellSize - 2
                        );
                    }
                }
            }

            yOffset += shape.length * cellSize + 15;
        });
    }

    drawLineClearAnimation(rows, progress) {
        this.ctx.fillStyle = `rgba(255, 255, 255, ${1 - progress})`;
        rows.forEach(row => {
            const drawY = row - HIDDEN_ROWS;
            if (drawY >= 0) {
                this.ctx.fillRect(0, drawY * this.cellSize, this.canvas.width, this.cellSize);
            }
        });
    }
}
