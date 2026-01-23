// Local storage for high scores and settings
class Storage {
    constructor() {
        this.prefix = 'tetris_';
    }

    get(key, defaultValue = null) {
        try {
            const value = localStorage.getItem(this.prefix + key);
            return value ? JSON.parse(value) : defaultValue;
        } catch (e) {
            return defaultValue;
        }
    }

    set(key, value) {
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
        } catch (e) {
            console.warn('Could not save to localStorage');
        }
    }

    getHighScore() {
        return this.get('highScore', 0);
    }

    setHighScore(score) {
        const current = this.getHighScore();
        if (score > current) {
            this.set('highScore', score);
            return true;
        }
        return false;
    }

    getStats() {
        return this.get('stats', {
            gamesPlayed: 0,
            totalLines: 0,
            totalScore: 0,
            maxLevel: 1
        });
    }

    updateStats(score, lines, level) {
        const stats = this.getStats();
        stats.gamesPlayed++;
        stats.totalLines += lines;
        stats.totalScore += score;
        stats.maxLevel = Math.max(stats.maxLevel, level);
        this.set('stats', stats);
    }
}

const storage = new Storage();
