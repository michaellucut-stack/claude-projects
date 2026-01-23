// Input handler for keyboard, touch, and on-screen buttons
class InputHandler {
    constructor(game) {
        this.game = game;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchStartTime = 0;
        this.isTouching = false;

        this.setupKeyboard();
        this.setupTouch();
        this.setupButtons();
    }

    setupKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (!this.game.isRunning || this.game.isPaused) {
                if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
                    if (this.game.isPaused) this.game.resume();
                }
                return;
            }

            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.game.moveLeft();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.game.moveRight();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.game.softDrop();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.game.rotate();
                    break;
                case ' ':
                    e.preventDefault();
                    this.game.hardDrop();
                    break;
                case 'c':
                case 'C':
                    e.preventDefault();
                    this.game.hold();
                    break;
                case 'p':
                case 'P':
                case 'Escape':
                    e.preventDefault();
                    this.game.pause();
                    break;
            }
        });
    }

    setupTouch() {
        const canvas = document.getElementById('game-canvas');

        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.touchStartX = touch.clientX;
            this.touchStartY = touch.clientY;
            this.touchStartTime = Date.now();
            this.isTouching = true;
        }, { passive: false });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });

        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (!this.isTouching || !this.game.isRunning || this.game.isPaused) return;

            const touch = e.changedTouches[0];
            const deltaX = touch.clientX - this.touchStartX;
            const deltaY = touch.clientY - this.touchStartY;
            const deltaTime = Date.now() - this.touchStartTime;

            const minSwipeDistance = 30;
            const maxTapTime = 200;
            const maxTapDistance = 15;

            // Check for tap (rotate)
            if (deltaTime < maxTapTime &&
                Math.abs(deltaX) < maxTapDistance &&
                Math.abs(deltaY) < maxTapDistance) {
                this.game.rotate();
                this.isTouching = false;
                return;
            }

            // Check for swipe
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // Horizontal swipe
                if (Math.abs(deltaX) > minSwipeDistance) {
                    if (deltaX > 0) {
                        this.game.moveRight();
                    } else {
                        this.game.moveLeft();
                    }
                }
            } else {
                // Vertical swipe
                if (Math.abs(deltaY) > minSwipeDistance) {
                    if (deltaY > 0) {
                        // Swipe down
                        if (deltaY > 100) {
                            this.game.hardDrop();
                        } else {
                            this.game.softDrop();
                        }
                    } else {
                        // Swipe up - hard drop
                        this.game.hardDrop();
                    }
                }
            }

            this.isTouching = false;
        }, { passive: false });
    }

    setupButtons() {
        const addButtonListener = (id, action, repeat = false) => {
            const btn = document.getElementById(id);
            if (!btn) return;

            let intervalId = null;

            const startAction = (e) => {
                e.preventDefault();
                if (!this.game.isRunning || this.game.isPaused) {
                    if (id === 'btn-pause' && this.game.isPaused) {
                        this.game.resume();
                    }
                    return;
                }
                action();
                if (repeat) {
                    intervalId = setInterval(action, 100);
                }
            };

            const stopAction = () => {
                if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                }
            };

            btn.addEventListener('touchstart', startAction, { passive: false });
            btn.addEventListener('mousedown', startAction);
            btn.addEventListener('touchend', stopAction);
            btn.addEventListener('mouseup', stopAction);
            btn.addEventListener('mouseleave', stopAction);
        };

        addButtonListener('btn-left', () => this.game.moveLeft(), true);
        addButtonListener('btn-right', () => this.game.moveRight(), true);
        addButtonListener('btn-down', () => this.game.softDrop(), true);
        addButtonListener('btn-rotate', () => this.game.rotate());
        addButtonListener('btn-drop', () => this.game.hardDrop());
        addButtonListener('btn-hold', () => this.game.hold());
        addButtonListener('btn-pause', () => {
            if (this.game.isPaused) {
                this.game.resume();
            } else {
                this.game.pause();
            }
        });
    }
}
