/**
 * UR WORLD - Enhanced Quiz System v2.0
 * Integrated with module progress tracking
 */

(function() {
    'use strict';
    
    // ========================================
    // QUIZ STATE
    // ========================================
    
    const QuizState = {
        currentQuestion: 0,
        totalQuestions: 3,
        correctAnswers: 2,
        startTime: null,
        endTime: null,
        timerInterval: null,
        quizId: null,
        moduleId: null,
        answers: []
    };
    
    // ========================================
    // SETTINGS
    // ========================================
    
    function getSettings() {
        try {
            const settings = localStorage.getItem('urworld_settings');
            return settings ? JSON.parse(settings) : {
                quizTimer: false,
                sounds: true,
                showExplanations: true
            };
        } catch {
            return {
                quizTimer: false,
                sounds: true,
                showExplanations: true
            };
        }
    }
    
    // ========================================
    // TIMER FUNCTIONALITY
    // ========================================
    
    function startTimer() {
        const settings = getSettings();
        if (!settings.quizTimer) return;
        
        QuizState.startTime = Date.now();
        
        // Create timer display
        const timerEl = document.createElement('div');
        timerEl.id = 'quizTimer';
        timerEl.className = 'quiz-timer';
        timerEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #ef4444, #dc2626);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            font-weight: 700;
            font-size: 1rem;
            box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
            z-index: 100;
            animation: fadeIn 0.4s ease;
        `;
        timerEl.innerHTML = '⏱️ <span id="timerValue">00:00</span>';
        document.body.appendChild(timerEl);
        
        // Update timer every second
        QuizState.timerInterval = setInterval(updateTimer, 1000);
    }
    
    function updateTimer() {
        const elapsed = Math.floor((Date.now() - QuizState.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        const timerValue = document.getElementById('timerValue');
        if (timerValue) {
            timerValue.textContent = 
                `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }
        
        // Warning at 2 minutes
        const timerEl = document.getElementById('quizTimer');
        if (elapsed >= 120 && timerEl && !timerEl.classList.contains('warning')) {
            timerEl.classList.add('warning');
            timerEl.style.animation = 'pulse 0.5s ease infinite';
        }
    }
    
    function stopTimer() {
        if (QuizState.timerInterval) {
            clearInterval(QuizState.timerInterval);
            QuizState.timerInterval = null;
        }
        
        QuizState.endTime = Date.now();
        
        const timerEl = document.getElementById('quizTimer');
        if (timerEl) {
            setTimeout(() => timerEl.remove(), 500);
        }
    }
    
    function getElapsedTime() {
        if (!QuizState.startTime || !QuizState.endTime) return 0;
        return Math.floor((QuizState.endTime - QuizState.startTime) / 1000);
    }
    
    // ========================================
    // SOUND EFFECTS
    // ========================================
    
    function playSound(type) {
        const settings = getSettings();
        if (!settings.sounds) return;
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            if (type === 'correct') {
                oscillator.frequency.value = 800;
                gainNode.gain.value = 0.3;
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.2);
            } else if (type === 'wrong') {
                oscillator.frequency.value = 200;
                gainNode.gain.value = 0.3;
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.3);
            } else if (type === 'complete') {
                oscillator.frequency.value = 1000;
                gainNode.gain.value = 0.3;
                oscillator.start();
                setTimeout(() => {
                    oscillator.frequency.value = 1200;
                }, 100);
                oscillator.stop(audioContext.currentTime + 0.4);
            }
        } catch (error) {
            console.log('Audio not supported');
        }
    }
    
    // ========================================
    // QUIZ INITIALIZATION
    // ========================================
    
    function initQuiz() {
        const quizOptions = document.querySelectorAll('.quiz-option');
        const feedbackBox = document.getElementById('feedbackBox');
        const feedbackText = document.getElementById('feedbackText');
        const nextBtn = document.getElementById('nextBtn');
        
        if (quizOptions.length === 0) return;
        
        // Get quiz info from URL
        const path = window.location.pathname;
        QuizState.quizId = path.split('/').pop().replace('.html', '');
        
        // Extract base quiz ID (e.g., kuis-merkurius from kuis-merkurius-1)
        const baseQuizId = QuizState.quizId.replace(/-\d+$/, '');
        QuizState.moduleId = baseQuizId.replace('kuis-', 'modul-');
        
        // Get question number
        const questionHeader = document.querySelector('.quiz-header h2');
        if (questionHeader) {
            const match = questionHeader.textContent.match(/(\d+) dari (\d+)/);
            if (match) {
                QuizState.currentQuestion = parseInt(match[1]);
                QuizState.totalQuestions = parseInt(match[2]);
            }
        }
        
        // Start timer on first question
        if (QuizState.currentQuestion === 1) {
            startTimer();
        }
        
        let answerSelected = false;
        
        // Add click event to each option
        quizOptions.forEach(option => {
            option.addEventListener('click', function() {
                if (answerSelected) return;
                
                const isCorrect = this.dataset.correct === 'true';
                answerSelected = true;
                
                // Save answer
                QuizState.answers.push({
                    question: QuizState.currentQuestion,
                    correct: isCorrect
                });
                
                // Update correct answers count
                if (isCorrect) {
                    QuizState.correctAnswers++;
                    playSound('correct');
                } else {
                    playSound('wrong');
                }
                
                // Disable all options and show answers
                quizOptions.forEach(opt => {
                    opt.disabled = true;
                    
                    if (opt.dataset.correct === 'true') {
                        opt.classList.add('correct');
                        opt.querySelector('.quiz-icon').textContent = '✓';
                    } else {
                        if (opt === this && !isCorrect) {
                            opt.classList.add('wrong');
                            opt.querySelector('.quiz-icon').textContent = '✗';
                        } else {
                            opt.style.opacity = '0.5';
                        }
                    }
                });
                
                // Show feedback
                showFeedback(isCorrect, feedbackBox, feedbackText);
                
                // Show next button
                if (nextBtn) {
                    nextBtn.classList.remove('hidden');
                    
                    // Update button text for last question
                    if (QuizState.currentQuestion === QuizState.totalQuestions) {
                        nextBtn.textContent = 'LIHAT HASIL';
                    }
                }
            });
        });
        
        // Handle next button
        if (nextBtn) {
            nextBtn.addEventListener('click', handleNext);
        }
    }
    
    // ========================================
    // FEEDBACK DISPLAY
    // ========================================
    
    function showFeedback(isCorrect, feedbackBox, feedbackText) {
        if (!feedbackBox || !feedbackText) return;
        
        feedbackBox.classList.remove('hidden');
        
        if (isCorrect) {
            feedbackBox.classList.add('correct');
            feedbackBox.classList.remove('wrong');
            
            const messages = [
                '🎉 Benar! Jawaban kamu tepat sekali!',
                '✨ Sempurna! Kamu memahami materinya!',
                '🌟 Hebat! Jawaban yang sangat tepat!',
                '👏 Luar biasa! Terus pertahankan!',
                '💯 Correct! Kamu menguasai materi ini!'
            ];
            
            feedbackText.textContent = messages[Math.floor(Math.random() * messages.length)];
        } else {
            feedbackBox.classList.add('wrong');
            feedbackBox.classList.remove('correct');
            feedbackText.textContent = '❌ Kurang tepat. Coba perhatikan jawaban yang benar ya!';
        }
        
        feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    
    // ========================================
    // NAVIGATION
    // ========================================
    
    function handleNext() {
        const nextQuizLink = document.getElementById('nextQuiz');
        
        if (QuizState.currentQuestion === QuizState.totalQuestions) {
            // Last question - show results
            stopTimer();
            showResults();
        } else if (nextQuizLink && nextQuizLink.href && nextQuizLink.href !== '#') {
            // Go to next question
            window.location.href = nextQuizLink.href;
        } else {
            // Fallback
            window.history.back();
        }
    }
    
    // ========================================
    // RESULTS DISPLAY
    // ========================================
    
    function showResults() {
        const score = Math.round((QuizState.correctAnswers / QuizState.totalQuestions) * 100);
        const elapsedTime = getElapsedTime();
        const isPerfect = score === 100;
        const isPassing = score >= 60;
        
        // Save quiz result using ModuleProgress
        if (window.URWorldNav && window.URWorldNav.ModuleProgress) {
            const baseQuizId = QuizState.quizId.replace(/-\d+$/, '');
            window.URWorldNav.ModuleProgress.markQuizAsCompleted(baseQuizId, score);
        }
        
        // Save detailed quiz result
        saveQuizResult(score, elapsedTime);
        
        // Play completion sound
        playSound('complete');
        
        // Show confetti for high scores
        if (score >= 80 && window.URWorldNav && window.URWorldNav.createConfetti) {
            window.URWorldNav.createConfetti();
        }
        
        // Build results HTML
        const resultsHTML = `
            <div class="quiz-results" style="text-align: center; padding: 30px; background: linear-gradient(135deg, ${isPassing ? '#22c55e, #16a34a' : '#ef4444, #dc2626'}); color: white; border-radius: 20px; margin: 20px 0; box-shadow: 0 10px 30px rgba(0,0,0,0.2); animation: slideUp 0.5s ease;">
                <h2 style="font-size: 2.5rem; margin-bottom: 10px;">${isPassing ? '🎉 Selamat!' : '💪 Tetap Semangat!'}</h2>
                <div style="font-size: 4rem; font-weight: 900; margin: 20px 0; text-shadow: 0 4px 10px rgba(0,0,0,0.3);">${score}%</div>
                <div style="font-size: 1.2rem; opacity: 0.95; margin-bottom: 20px;">${getScoreMessage(score)}</div>
                <div style="display: flex; justify-content: center; gap: 10px; font-size: 2.5rem; margin: 20px 0;">
                    ${getStarsHTML(score)}
                </div>
                <div style="margin: 20px 0; padding: 15px; background: rgba(255,255,255,0.2); border-radius: 10px; backdrop-filter: blur(10px);">
                    <div style="margin-bottom: 10px; font-size: 1.1rem;">
                        <strong>✓ Benar:</strong> ${QuizState.correctAnswers} dari ${QuizState.totalQuestions}
                    </div>
                    ${elapsedTime > 0 ? `<div style="font-size: 1.1rem;"><strong>⏱️ Waktu:</strong> ${formatTime(elapsedTime)}</div>` : ''}
                </div>
                ${isPassing ? 
                    `<div style="margin: 20px 0; padding: 15px; background: rgba(255,255,255,0.2); border-radius: 10px;">
                        <div style="font-size: 1.1rem; font-weight: 600;">✨ Modul selanjutnya telah terbuka!</div>
                    </div>` : 
                    `<div style="margin: 20px 0; padding: 15px; background: rgba(255,255,255,0.2); border-radius: 10px;">
                        <div style="font-size: 1rem;">Skor minimal 60% untuk membuka modul berikutnya</div>
                    </div>`
                }
                <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 25px;">
                    <a href="pilih-dunia.html" class="btn btn-primary-green" style="width: 100%; padding: 16px; background: rgba(255,255,255,0.9); color: #0a4d2f; border: none; border-radius: 12px; font-weight: 700; text-decoration: none; display: block; transition: all 0.3s ease;">
                        🏠 Kembali ke Beranda
                    </a>
                    ${!isPassing ? 
                        `<button onclick="window.location.reload()" class="btn" style="width: 100%; padding: 16px; background: rgba(255,255,255,0.2); color: white; border: 2px solid white; border-radius: 12px; font-weight: 700; cursor: pointer;">
                            🔄 Coba Lagi
                        </button>` : ''
                    }
                </div>
            </div>
        `;
        
        // Replace quiz content with results
        const quizContainer = document.getElementById('quizContainer');
        if (quizContainer) {
            quizContainer.innerHTML = resultsHTML;
        } else {
            const mainContent = document.querySelector('.app-content-white');
            if (mainContent) {
                mainContent.innerHTML = resultsHTML;
            }
        }
        
        // Hide next button
        const nextBtn = document.getElementById('nextBtn');
        if (nextBtn) {
            nextBtn.style.display = 'none';
        }
        
        // Update progress bar to 100%
        const progressFill = document.querySelector('.progress-fill');
        if (progressFill) {
            progressFill.style.width = '100%';
        }
    }
    
    function getScoreMessage(score) {
        if (score === 100) return '🏆 Sempurna! Kamu menguasai materi ini dengan baik!';
        if (score >= 80) return '⭐ Bagus sekali! Pertahankan semangat belajarmu!';
        if (score >= 60) return '👍 Lumayan! Terus tingkatkan pemahamanmu!';
        return '💪 Jangan menyerah! Baca lagi modulnya dan coba lagi!';
    }
    
    function getStarsHTML(score) {
        const stars = score === 100 ? 3 : score >= 60 ? 2 : 1;
        let html = '';
        
        for (let i = 0; i < 3; i++) {
            if (i < stars) {
                html += '<span class="star" style="color: #ffd700; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); animation: starPop ' + (0.5 + i * 0.1) + 's ease backwards;">⭐</span>';
            } else {
                html += '<span class="star" style="opacity: 0.3; filter: grayscale(1);">⭐</span>';
            }
        }
        
        return html;
    }
    
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${String(secs).padStart(2, '0')}`;
    }
    
    // ========================================
    // DATA PERSISTENCE
    // ========================================
    
    function saveQuizResult(score, time) {
        try {
            const progress = JSON.parse(localStorage.getItem('urworld_quiz_history') || '{}');
            
            if (!progress[QuizState.quizId]) {
                progress[QuizState.quizId] = [];
            }
            
            progress[QuizState.quizId].push({
                score,
                time,
                date: new Date().toISOString(),
                perfectScore: score === 100,
                answers: QuizState.answers
            });
            
            // Keep only last 5 attempts per quiz
            if (progress[QuizState.quizId].length > 5) {
                progress[QuizState.quizId] = progress[QuizState.quizId].slice(-5);
            }
            
            localStorage.setItem('urworld_quiz_history', JSON.stringify(progress));
        } catch (error) {
            console.error('Error saving quiz result:', error);
        }
    }
    
    // ========================================
    // ADD ANIMATIONS
    // ========================================
    
    function addAnimationStyles() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes starPop {
                0% {
                    transform: scale(0) rotate(-180deg);
                    opacity: 0;
                }
                50% {
                    transform: scale(1.2);
                }
                100% {
                    transform: scale(1) rotate(0deg);
                    opacity: 1;
                }
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.05); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // ========================================
    // INITIALIZATION
    // ========================================
    
    function init() {
        addAnimationStyles();
        initQuiz();
        console.log('%cUR WORLD Enhanced Quiz System v2.0 Loaded', 'color: #22c55e; font-weight: bold;');
    }
    
    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        stopTimer();
    });
    
    // Export for debugging
    window.QuizDebug = {
        getState: () => QuizState,
        getSettings,
        playSound
    };
    
})();