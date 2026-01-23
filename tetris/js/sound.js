// Sound manager using Web Audio API
class SoundManager {
    constructor() {
        this.context = null;
        this.enabled = true;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported');
            this.enabled = false;
        }
    }

    // Generate a simple tone
    playTone(frequency, duration, type = 'square', volume = 0.3) {
        if (!this.enabled || !this.context) return;

        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);

        gainNode.gain.setValueAtTime(volume, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + duration);
    }

    // Play multiple tones in sequence
    playSequence(notes, interval = 0.1) {
        if (!this.enabled || !this.context) return;

        notes.forEach((note, i) => {
            setTimeout(() => {
                this.playTone(note.freq, note.duration || 0.1, note.type || 'square', note.volume || 0.2);
            }, i * interval * 1000);
        });
    }

    move() {
        this.playTone(200, 0.05, 'square', 0.1);
    }

    rotate() {
        this.playTone(300, 0.08, 'square', 0.15);
    }

    softDrop() {
        this.playTone(150, 0.03, 'square', 0.08);
    }

    hardDrop() {
        this.playTone(100, 0.15, 'triangle', 0.25);
    }

    lock() {
        this.playTone(180, 0.1, 'triangle', 0.2);
    }

    hold() {
        this.playSequence([
            { freq: 250, duration: 0.05 },
            { freq: 350, duration: 0.05 }
        ], 0.05);
    }

    lineClear(lines) {
        const baseFreq = 400;
        const notes = [];
        for (let i = 0; i < lines; i++) {
            notes.push({ freq: baseFreq + i * 100, duration: 0.1, volume: 0.25 });
        }
        this.playSequence(notes, 0.08);
    }

    levelUp() {
        this.playSequence([
            { freq: 400, duration: 0.1 },
            { freq: 500, duration: 0.1 },
            { freq: 600, duration: 0.1 },
            { freq: 800, duration: 0.2 }
        ], 0.1);
    }

    gameOver() {
        this.playSequence([
            { freq: 400, duration: 0.2, type: 'sawtooth' },
            { freq: 300, duration: 0.2, type: 'sawtooth' },
            { freq: 200, duration: 0.4, type: 'sawtooth' }
        ], 0.2);
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

const sound = new SoundManager();
