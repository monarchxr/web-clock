class Timer {
    constructor() {
        this.timeLeft = 0;
        this.totalTime = 0;
        this.isRunning = false;
        this.interval = null;
        this.tickAudio = new Audio('tick-sound.wav');
        this.completionAudio = new Audio('homecoming.mp3');
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
    }
    
    initializeElements() {
        this.minutesDisplay = document.getElementById('minutes');
        this.secondsDisplay = document.getElementById('seconds');
        this.millisecondsDisplay = document.getElementById('milliseconds');
        this.progressFill = document.getElementById('progressFill');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.customMinutesInput = document.getElementById('customMinutes');
        this.customSecondsInput = document.getElementById('customSeconds');
        this.setCustomTimeBtn = document.getElementById('setCustomTime');
    }
    
    bindEvents() {
        // Preset time buttons
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const timeInSeconds = parseInt(btn.dataset.time);
                this.setTime(timeInSeconds);
            });
        });
        
        // Control buttons
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        
        // Custom time input
        this.setCustomTimeBtn.addEventListener('click', () => this.setCustomTime());
        
        // Enter key support for custom time inputs
        this.customMinutesInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.setCustomTime();
        });
        this.customSecondsInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.setCustomTime();
        });
        
        // Audio preloading
        this.tickAudio.load();
        this.completionAudio.load();
    }
    
    setTime(seconds) {
        this.timeLeft = seconds;
        this.totalTime = seconds;
        this.updateDisplay();
        this.updateProgress();
        this.reset();
    }
    
    setCustomTime() {
        const minutes = parseInt(this.customMinutesInput.value) || 0;
        const seconds = parseInt(this.customSecondsInput.value) || 0;
        const totalSeconds = minutes * 60 + seconds;
        
        if (totalSeconds > 0) {
            this.setTime(totalSeconds);
            this.customMinutesInput.value = '';
            this.customSecondsInput.value = '';
        } else {
            alert('Masukkan waktu yang valid!');
        }
    }
    
    start() {
        if (this.timeLeft <= 0) return;
        
        this.isRunning = true;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        
        this.interval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            this.updateProgress();
            
            // Play tick sound every second
            if (this.timeLeft > 0) {
                this.playTickSound();
            }
            
            if (this.timeLeft <= 0) {
                this.complete();
            }
        }, 1000);
    }
    
    pause() {
        this.isRunning = false;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        clearInterval(this.interval);
    }
    
    reset() {
        this.pause();
        this.timeLeft = this.totalTime;
        this.updateDisplay();
        this.updateProgress();
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
    }
    
    complete() {
        this.pause();
        this.playCompletionSound();
        this.showCompletionAnimation();
        
        // Show notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Timer Selesai!', {
                body: 'Waktu yang ditentukan telah habis!',
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⏰</text></svg>'
            });
        }
        
        // Request notification permission if not granted
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        
        this.minutesDisplay.textContent = minutes.toString().padStart(2, '0');
        this.secondsDisplay.textContent = seconds.toString().padStart(2, '0');
        
        // Update milliseconds display (showing countdown effect)
        if (this.isRunning) {
            this.millisecondsDisplay.textContent = '00';
        } else {
            this.millisecondsDisplay.textContent = '00';
        }
    }
    
    updateProgress() {
        if (this.totalTime > 0) {
            const progress = ((this.totalTime - this.timeLeft) / this.totalTime) * 100;
            this.progressFill.style.width = `${progress}%`;
        } else {
            this.progressFill.style.width = '0%';
        }
    }
    
    playTickSound() {
        // Reset audio to beginning and play
        this.tickAudio.currentTime = 0;
        this.tickAudio.play().catch(e => {
            // Handle autoplay restrictions
            console.log('Tick sound autoplay blocked:', e);
        });
    }
    
    playCompletionSound() {
        // Play completion music
        this.completionAudio.currentTime = 0;
        this.completionAudio.play().catch(e => {
            console.log('Completion sound autoplay blocked:', e);
        });
    }
    
    showCompletionAnimation() {
        const timerCard = document.querySelector('.timer-card');
        timerCard.classList.add('timer-complete');
        
        setTimeout(() => {
            timerCard.classList.remove('timer-complete');
        }, 500);
    }
    
    // Format time for display
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
}

// Initialize timer when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const timer = new Timer();
    
    // Set default time to 5 minutes
    timer.setTime(300);
    
    // Add some additional features
    document.addEventListener('keydown', (e) => {
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                if (timer.isRunning) {
                    timer.pause();
                } else if (timer.timeLeft > 0) {
                    timer.start();
                }
                break;
            case 'KeyR':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    timer.reset();
                }
                break;
        }
    });
    
    // Add visual feedback for keyboard shortcuts
    const shortcutsInfo = document.createElement('div');
    shortcutsInfo.innerHTML = `
        <div style="margin-top: 20px; font-size: 0.9rem; color: #666;">
            <strong>Shortcuts:</strong> Space (Start/Pause), Ctrl+R (Reset)
        </div>
    `;
    document.querySelector('.timer-card').appendChild(shortcutsInfo);
});

// Service Worker for offline support (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}