/**
 * UR WORLD - Profile Page Management
 * Handles user profile, stats, achievements, and progress tracking
 */

(function() {
    'use strict';
    
    // ========================================
    // USER DATA MANAGEMENT
    // ========================================
    
    const UserProfile = {
        name: 'Pengguna UR WORLD',
        level: 1,
        totalPoints: 0,
        completedModules: 0,
        achievements: 0,
        streak: 0,
        lastVisit: null,
        progress: {
            physics: 0,
            biology: 0
        },
        activities: [],
        achievementList: [
            { id: 'first_step', name: 'First Step', desc: 'Selesaikan modul pertama', icon: '🎯', unlocked: false },
            { id: 'bookworm', name: 'Bookworm', desc: 'Selesaikan 5 modul', icon: '📖', unlocked: false },
            { id: 'quiz_master', name: 'Quiz Master', desc: 'Skor sempurna di 3 kuis', icon: '🧠', unlocked: false },
            { id: 'speed_learner', name: 'Speed Learner', desc: 'Selesaikan kuis dalam 30 detik', icon: '⚡', unlocked: false },
            { id: 'on_fire', name: 'On Fire', desc: 'Belajar 7 hari beruntun', icon: '🔥', unlocked: false },
            { id: 'champion', name: 'Champion', desc: 'Selesaikan semua modul', icon: '👑', unlocked: false }
        ]
    };
    
    // ========================================
    // LOCAL STORAGE FUNCTIONS
    // ========================================
    
    function loadUserProfile() {
        try {
            const saved = localStorage.getItem('urworld_profile');
            if (saved) {
                Object.assign(UserProfile, JSON.parse(saved));
            }
            
            // Calculate streak
            updateStreak();
            
            // Load completed modules
            const completedModules = JSON.parse(localStorage.getItem('completedModules')) || [];
            UserProfile.completedModules = completedModules.length;
            
            // Calculate progress
            calculateProgress();
            
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    }
    
    function saveUserProfile() {
        try {
            localStorage.setItem('urworld_profile', JSON.stringify(UserProfile));
        } catch (error) {
            console.error('Error saving profile:', error);
        }
    }
    
    // ========================================
    // STREAK CALCULATION
    // ========================================
    
    function updateStreak() {
        const today = new Date().toDateString();
        const lastVisit = UserProfile.lastVisit;
        
        if (!lastVisit) {
            UserProfile.streak = 1;
        } else {
            const lastDate = new Date(lastVisit);
            const todayDate = new Date(today);
            const diffTime = todayDate - lastDate;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 0) {
                // Same day, no change
            } else if (diffDays === 1) {
                // Consecutive day
                UserProfile.streak++;
            } else {
                // Streak broken
                UserProfile.streak = 1;
            }
        }
        
        UserProfile.lastVisit = today;
        
        // Check for streak achievement
        if (UserProfile.streak >= 7) {
            unlockAchievement('on_fire');
        }
        
        saveUserProfile();
    }
    
    // ========================================
    // PROGRESS CALCULATION
    // ========================================
    
    function calculateProgress() {
        const completedModules = JSON.parse(localStorage.getItem('completedModules')) || [];
        
        // Count physics modules (prefix: modul-fisika)
        const physicsModules = completedModules.filter(m => m.includes('fisika')).length;
        const totalPhysicsModules = 4; // Update based on actual number
        UserProfile.progress.physics = Math.round((physicsModules / totalPhysicsModules) * 100);
        
        // Count biology modules (prefix: modul-biologi)
        const biologyModules = completedModules.filter(m => m.includes('biologi')).length;
        const totalBiologyModules = 4; // Update based on actual number
        UserProfile.progress.biology = Math.round((biologyModules / totalBiologyModules) * 100);
        
        // Calculate total points (each module = 100 points)
        UserProfile.totalPoints = completedModules.length * 100;
        
        // Calculate level (every 500 points = 1 level)
        UserProfile.level = Math.floor(UserProfile.totalPoints / 500) + 1;
        
        // Check achievements
        checkModuleAchievements(completedModules.length);
    }
    
    // ========================================
    // ACHIEVEMENT SYSTEM
    // ========================================
    
    function checkModuleAchievements(completedCount) {
        if (completedCount >= 1) {
            unlockAchievement('first_step');
        }
        if (completedCount >= 5) {
            unlockAchievement('bookworm');
        }
        if (completedCount >= 8) {
            unlockAchievement('champion');
        }
    }
    
    function unlockAchievement(achievementId) {
        const achievement = UserProfile.achievementList.find(a => a.id === achievementId);
        
        if (achievement && !achievement.unlocked) {
            achievement.unlocked = true;
            UserProfile.achievements++;
            
            // Show notification
            showToast(`🎉 Pencapaian baru: ${achievement.name}!`, 'success');
            
            // Add activity
            addActivity(`Membuka pencapaian: ${achievement.name}`, achievement.icon);
            
            saveUserProfile();
            renderAchievements();
        }
    }
    
    // ========================================
    // ACTIVITY TRACKING
    // ========================================
    
    function addActivity(title, icon = '📚') {
        const activity = {
            title,
            icon,
            timestamp: new Date().toISOString()
        };
        
        UserProfile.activities.unshift(activity);
        
        // Keep only last 10 activities
        if (UserProfile.activities.length > 10) {
            UserProfile.activities = UserProfile.activities.slice(0, 10);
        }
        
        saveUserProfile();
    }
    
    function formatActivityTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return 'Baru saja';
        if (diffMins < 60) return `${diffMins} menit yang lalu`;
        if (diffHours < 24) return `${diffHours} jam yang lalu`;
        if (diffDays === 1) return 'Kemarin';
        return `${diffDays} hari yang lalu`;
    }
    
    // ========================================
    // UI RENDERING
    // ========================================
    
    function renderProfile() {
        // Update name and level
        const userNameEl = document.getElementById('userName');
        const userLevelEl = document.getElementById('userLevel');
        
        if (userNameEl) userNameEl.textContent = UserProfile.name;
        if (userLevelEl) userLevelEl.textContent = UserProfile.level;
        
        // Update stats
        document.getElementById('completedModules').textContent = UserProfile.completedModules;
        document.getElementById('totalPoints').textContent = UserProfile.totalPoints;
        document.getElementById('achievements').textContent = UserProfile.achievements;
        document.getElementById('streak').textContent = UserProfile.streak;
        
        // Update progress bars
        updateProgressBar('physics', UserProfile.progress.physics);
        updateProgressBar('biology', UserProfile.progress.biology);
        
        // Render achievements
        renderAchievements();
        
        // Render activities
        renderActivities();
    }
    
    function updateProgressBar(subject, percentage) {
        const bar = document.getElementById(`${subject}Bar`);
        const percent = document.getElementById(`${subject}Percent`);
        
        if (bar && percent) {
            setTimeout(() => {
                bar.style.width = `${percentage}%`;
                percent.textContent = `${percentage}%`;
            }, 100);
        }
    }
    
    function renderAchievements() {
        const grid = document.getElementById('achievementsGrid');
        if (!grid) return;
        
        grid.innerHTML = UserProfile.achievementList.map(ach => `
            <div class="achievement-card ${ach.unlocked ? 'unlocked' : 'locked'}">
                <div class="achievement-icon">${ach.icon}</div>
                <div class="achievement-name">${ach.name}</div>
                <div class="achievement-desc">${ach.desc}</div>
            </div>
        `).join('');
    }
    
    function renderActivities() {
        const list = document.getElementById('activityList');
        if (!list) return;
        
        if (UserProfile.activities.length === 0) {
            list.innerHTML = `
                <div class="activity-item">
                    <div class="activity-icon">📚</div>
                    <div class="activity-content">
                        <div class="activity-title">Belum ada aktivitas</div>
                        <div class="activity-time">Mulai belajar sekarang!</div>
                    </div>
                </div>
            `;
            return;
        }
        
        list.innerHTML = UserProfile.activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">${activity.icon}</div>
                <div class="activity-content">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-time">${formatActivityTime(activity.timestamp)}</div>
                </div>
            </div>
        `).join('');
    }
    
    // ========================================
    // TOAST NOTIFICATIONS
    // ========================================
    
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideDown 0.4s ease';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }
    
    // ========================================
    // EDIT PROFILE
    // ========================================
    
    function showEditProfileModal() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Edit Profil</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="input-group">
                        <label>Nama</label>
                        <input type="text" id="editName" value="${UserProfile.name}" class="form-input">
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary modal-cancel">Batal</button>
                    <button class="btn btn-primary-green modal-save">Simpan</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Event listeners
        modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
        modal.querySelector('.modal-cancel').addEventListener('click', () => modal.remove());
        modal.querySelector('.modal-save').addEventListener('click', () => {
            const newName = document.getElementById('editName').value.trim();
            if (newName) {
                UserProfile.name = newName;
                saveUserProfile();
                renderProfile();
                showToast('Profil berhasil diperbarui!', 'success');
                modal.remove();
            }
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    }
    
    // ========================================
    // LOGOUT CONFIRMATION
    // ========================================
    
    function confirmLogout() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Konfirmasi Keluar</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <p>Apakah Anda yakin ingin keluar dari akun?</p>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary modal-cancel">Batal</button>
                    <button class="btn btn-danger modal-confirm">Ya, Keluar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Event listeners
        modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
        modal.querySelector('.modal-cancel').addEventListener('click', () => modal.remove());
        modal.querySelector('.modal-confirm').addEventListener('click', () => {
            // Don't clear all localStorage, keep user progress
            showToast('Berhasil keluar. Sampai jumpa!', 'success');
            setTimeout(() => {
                window.location.href = 'welcome.html';
            }, 1500);
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    }
    
    // ========================================
    // INITIALIZATION
    // ========================================
    
    function init() {
        // Load and display profile
        loadUserProfile();
        renderProfile();
        
        // Event listeners
        const editBtn = document.getElementById('editProfileBtn');
        if (editBtn) {
            editBtn.addEventListener('click', showEditProfileModal);
        }
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', confirmLogout);
        }
        
        const avatarEditBtn = document.querySelector('.avatar-edit-btn');
        if (avatarEditBtn) {
            avatarEditBtn.addEventListener('click', () => {
                showToast('Fitur ganti avatar akan segera hadir!', 'info');
            });
        }
        
        console.log('%cUR WORLD Profile Loaded', 'color: #4caf50; font-weight: bold;');
    }
    
    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    // Export functions for use in other scripts
    window.URWorldProfile = {
        addActivity,
        unlockAchievement,
        showToast,
        loadUserProfile,
        saveUserProfile
    };
    
})();