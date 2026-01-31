// src/app.js - Main Application Logic - WITH WRITING TASKS SUPPORT
// Now includes Objective, Theory, AND Writing Task support

// Global variables for dashboard instances
let teacherDashboard;
let studentDashboard;

// Initialize the app
class EduApp {
    constructor() {
        this.authManager = new AuthManager();
        this.loginComponent = new LoginComponent(this.authManager);
        this.currentUser = null;
        this.activationToken = null;
        
        this.init();
    }

    async init() {
        // Get activation token from main process
        try {
            const tokenResult = await window.electronAPI.getActivationToken();
            if (tokenResult.success) {
                this.activationToken = tokenResult.token;
            } else {
                console.error('Failed to get activation token');
                alert('Security error: Could not verify app activation');
                return;
            }
        } catch (error) {
            console.error('Error getting activation token:', error);
            alert('Security error: ' + error.message);
            return;
        }

        await this.showLogin();
        this.bindEvents();
    }

    async showLogin() {
        // Clean up global references
        window.teacherDashboard = null;
        window.studentDashboard = null;
        teacherDashboard = null;
        studentDashboard = null;

        // Change body style for login
        document.body.style.display = 'flex';
        document.body.style.alignItems = 'center';
        document.body.style.justifyContent = 'center';
        
        const appDiv = document.getElementById('app');
        appDiv.innerHTML = await this.loginComponent.render();
        this.loginComponent.bindEvents();
    }

    bindEvents() {
        // Listen for successful login
        document.addEventListener('loginSuccess', (event) => {
            this.currentUser = event.detail.user;
            this.showDashboard();
        });
    }

    showDashboard() {
        // Change body style for dashboard
        document.body.style.display = 'block';
        document.body.style.alignItems = 'initial';
        document.body.style.justifyContent = 'initial';
        
        const appDiv = document.getElementById('app');
        
        if (this.currentUser.role === 'teacher') {
            // Initialize teacher dashboard
            teacherDashboard = new TeacherDashboard(this.authManager, this.activationToken);
            window.teacherDashboard = teacherDashboard; // Make globally available
            appDiv.innerHTML = teacherDashboard.render();
            this.bindTeacherEvents();
        } else {
            // Initialize student dashboard
            studentDashboard = new StudentDashboard(this.authManager, this.activationToken);
            window.studentDashboard = studentDashboard; // Make globally available
            appDiv.innerHTML = studentDashboard.render();
            this.bindStudentEvents();
        }
    }

    bindTeacherEvents() {
        console.log('🔧 BINDING TEACHER EVENTS - Starting...');
        
        // Navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active class from all buttons and sections
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
                
                // Add active class to clicked button
                e.target.classList.add('active');
                
                // Show corresponding section
                const section = e.target.dataset.section;
                document.getElementById(`${section}-section`).classList.add('active');
            });
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', async () => {
            this.authManager.logout();
            this.currentUser = null;
            window.teacherDashboard = null;
            teacherDashboard = null;
            this.activationToken = null;
            await this.showLogin();
        });

        // Update questions summary whenever questions change
        const questionsContainer = document.getElementById('questionsContainer');
        if (questionsContainer) {
            const observer = new MutationObserver(() => {
                if (teacherDashboard && teacherDashboard.updateQuestionsSummary) {
                    teacherDashboard.updateQuestionsSummary();
                }
            });
            observer.observe(questionsContainer, { childList: true });
        }

        // ============= USE EVENT DELEGATION FOR ALL BUTTON CLICKS =============
        console.log('🔧 Setting up event delegation on document...');
        
        document.addEventListener('click', (e) => {
            // ============= QUESTION CREATION BUTTONS =============
            
            // Objective Questions Button
            if (e.target.id === 'addObjectiveBtn' || e.target.closest('#addObjectiveBtn')) {
                e.preventDefault();
                e.stopPropagation();
                console.log('✅ OBJECTIVE BUTTON CLICKED');
                if (teacherDashboard && teacherDashboard.showObjectiveQuestionModal) {
                    teacherDashboard.showObjectiveQuestionModal();
                }
                return false;
            }
            
            // Theory Questions Button
            if (e.target.id === 'addTheoryBtn' || e.target.closest('#addTheoryBtn')) {
                e.preventDefault();
                e.stopPropagation();
                console.log('✅ THEORY BUTTON CLICKED');
                if (teacherDashboard && teacherDashboard.showTheoryQuestionModal) {
                    teacherDashboard.showTheoryQuestionModal();
                }
                return false;
            }

            // ============= NEW: WRITING TASK BUTTON (FIXED) =============
            
            // Writing Task Button - FIXED ID TO MATCH HTML
            if (e.target.id === 'addWritingTaskBtn' || e.target.closest('#addWritingTaskBtn')) {
                e.preventDefault();
                e.stopPropagation();
                console.log('✅ WRITING TASK BUTTON CLICKED');
                if (teacherDashboard && teacherDashboard.showWritingTaskModal) {
                    teacherDashboard.showWritingTaskModal();
                } else {
                    console.error('❌ teacherDashboard.showWritingTaskModal not found');
                }
                return false;
            }

            // ============= ASSESSMENT ACTION BUTTONS =============

            // Save assessment button
            if (e.target.id === 'saveAssessmentBtn' || e.target.closest('#saveAssessmentBtn')) {
                e.preventDefault();
                console.log('💾 Save Assessment button clicked');
                teacherDashboard.saveAssessment();
                return false;
            }

            // Preview assessment button
            if (e.target.id === 'previewAssessmentBtn' || e.target.closest('#previewAssessmentBtn')) {
                e.preventDefault();
                console.log('👁 Preview Assessment button clicked');
                teacherDashboard.previewAssessment();
                return false;
            }

            // Clear all questions button
            if (e.target.id === 'clearAllBtn' || e.target.closest('#clearAllBtn')) {
                e.preventDefault();
                console.log('🗑 Clear All button clicked');
                teacherDashboard.clearAllQuestions();
                return false;
            }

            // ============= ASSESSMENT MANAGEMENT BUTTONS =============

            // Export assessment buttons
            if (e.target.closest('[onclick*="exportAssessment"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="exportAssessment"]');
                const onclickAttr = button.getAttribute('onclick');
                const assessmentId = onclickAttr.match(/'([^']+)'/)[1];
                teacherDashboard.exportAssessment(assessmentId);
                return false;
            }

            // Delete assessment buttons
            if (e.target.closest('[onclick*="deleteAssessment"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="deleteAssessment"]');
                const onclickAttr = button.getAttribute('onclick');
                const assessmentId = onclickAttr.match(/'([^']+)'/)[1];
                teacherDashboard.deleteAssessment(assessmentId);
                return false;
            }

            // Remove question buttons
            if (e.target.closest('[onclick*="removeQuestion"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="removeQuestion"]');
                const onclickAttr = button.getAttribute('onclick');
                const questionId = onclickAttr.match(/'([^']+)'/)[1];
                teacherDashboard.removeQuestion(questionId);
                return false;
            }

            // Activate assessment buttons
            if (e.target.closest('[onclick*="activateAssessment"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="activateAssessment"]');
                const onclickAttr = button.getAttribute('onclick');
                const assessmentId = onclickAttr.match(/'([^']+)'/)[1];
                teacherDashboard.activateAssessment(assessmentId);
                return false;
            }

            // Edit assessment buttons
            if (e.target.closest('[onclick*="editAssessment"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="editAssessment"]');
                const onclickAttr = button.getAttribute('onclick');
                const assessmentId = onclickAttr.match(/'([^']+)'/)[1];
                teacherDashboard.editAssessment(assessmentId);
                return false;
            }

            // ============= NEW: WRITING TASK MODAL BUTTONS =============

            // Close writing task modal
            if (e.target.closest('[onclick*="closeWritingModal"]')) {
                e.preventDefault();
                if (teacherDashboard && teacherDashboard.closeWritingModal) {
                    teacherDashboard.closeWritingModal();
                }
                return false;
            }

            // Add writing task from modal
            if (e.target.closest('[onclick*="addWritingTaskFromModal"]')) {
                e.preventDefault();
                if (teacherDashboard && teacherDashboard.addWritingTaskFromModal) {
                    teacherDashboard.addWritingTaskFromModal();
                }
                return false;
            }
        }, true); // USE CAPTURE PHASE

        console.log('✅ TEACHER EVENTS BINDING COMPLETE');
    }

    bindStudentEvents() {
        // Bind student dashboard events
        if (studentDashboard && studentDashboard.bindEvents) {
            studentDashboard.bindEvents();
        }

        // Navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active class from all buttons and sections
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
                
                // Add active class to clicked button
                e.target.classList.add('active');
                
                // Show corresponding section
                const section = e.target.dataset.section;
                document.getElementById(`${section}-section`).classList.add('active');
            });
        });

        // Student logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                this.authManager.logout();
                this.currentUser = null;
                window.studentDashboard = null;
                studentDashboard = null;
                this.activationToken = null;
                await this.showLogin();
            });
        }

        // Handle student dashboard button clicks using event delegation
        document.addEventListener('click', (e) => {
            // Start assessment buttons
            if (e.target.closest('[onclick*="startAssessment"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="startAssessment"]');
                const onclickAttr = button.getAttribute('onclick');
                const assessmentId = onclickAttr.match(/'([^']+)'/)[1];
                studentDashboard.startAssessment(assessmentId);
            }

            // Preview assessment buttons
            if (e.target.closest('[onclick*="previewAssessment"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="previewAssessment"]');
                const onclickAttr = button.getAttribute('onclick');
                const assessmentId = onclickAttr.match(/'([^']+)'/)[1];
                studentDashboard.previewAssessment(assessmentId);
            }

            // Retake assessment buttons
            if (e.target.closest('[onclick*="retakeAssessment"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="retakeAssessment"]');
                const onclickAttr = button.getAttribute('onclick');
                const assessmentId = onclickAttr.match(/'([^']+)'/)[1];
                studentDashboard.retakeAssessment(assessmentId);
            }

            // Delete imported assessment buttons
            if (e.target.closest('[onclick*="deleteImportedAssessment"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="deleteImportedAssessment"]');
                const onclickAttr = button.getAttribute('onclick');
                const assessmentId = onclickAttr.match(/'([^']+)'/)[1];
                studentDashboard.deleteImportedAssessment(assessmentId);
            }

            // View detailed results buttons
            if (e.target.closest('[onclick*="viewDetailedResults"]')) {
                e.preventDefault();
                const button = e.target.closest('[onclick*="viewDetailedResults"]');
                const onclickAttr = button.getAttribute('onclick');
                const submissionId = onclickAttr.match(/'([^']+)'/)[1];
                studentDashboard.viewDetailedResults(submissionId);
            }

            // Import assessment buttons
            if (e.target.closest('[onclick*="showImportDialog"]')) {
                e.preventDefault();
                studentDashboard.showImportDialog();
            }

            // Close modal buttons
            if (e.target.closest('[onclick*="closeModal"]')) {
                e.preventDefault();
                studentDashboard.closeModal();
            }

            // Import from file buttons
            if (e.target.closest('[onclick*="importFromFile"]')) {
                e.preventDefault();
                studentDashboard.importFromFile();
            }

            // Import from text buttons
            if (e.target.closest('[onclick*="importFromText"]')) {
                e.preventDefault();
                studentDashboard.importFromText();
            }

            // Return to dashboard buttons
            if (e.target.closest('[onclick*="returnToDashboard"]')) {
                e.preventDefault();
                studentDashboard.returnToDashboard();
            }

            // Assessment control buttons
            if (e.target.closest('[onclick*="submitAssessment"]')) {
                e.preventDefault();
                studentDashboard.submitAssessment();
            }

            if (e.target.closest('[onclick*="pauseAssessment"]')) {
                e.preventDefault();
                studentDashboard.pauseAssessment();
            }

            if (e.target.closest('[onclick*="exitAssessment"]')) {
                e.preventDefault();
                studentDashboard.exitAssessment();
            }

            // ============= NEW: REPORT CARD BUTTONS =============
            
            // View report card
            if (e.target.closest('[onclick*="viewReportCard"]')) {
                e.preventDefault();
                if (studentDashboard && studentDashboard.viewReportCard) {
                    studentDashboard.viewReportCard();
                }
            }

            // Export report card
            if (e.target.closest('[onclick*="exportReportCard"]')) {
                e.preventDefault();
                if (studentDashboard && studentDashboard.exportReportCard) {
                    studentDashboard.exportReportCard();
                }
            }

            // Print report card
            if (e.target.closest('[onclick*="printReportCard"]')) {
                e.preventDefault();
                if (studentDashboard && studentDashboard.printReportCard) {
                    studentDashboard.printReportCard();
                }
            }
        });

        // Listen for student logout event
        document.addEventListener('studentLogout', async () => {
            this.authManager.logout();
            this.currentUser = null;
            window.studentDashboard = null;
            studentDashboard = null;
            this.activationToken = null;
            await this.showLogin();
        });

        // Handle filter changes
        const teacherFilter = document.getElementById('teacherFilter');
        const typeFilter = document.getElementById('typeFilter');
        
        if (teacherFilter) {
            teacherFilter.addEventListener('change', () => {
                if (studentDashboard && studentDashboard.applyFilters) {
                    studentDashboard.applyFilters();
                }
            });
        }
        
        if (typeFilter) {
            typeFilter.addEventListener('change', () => {
                if (studentDashboard && studentDashboard.applyFilters) {
                    studentDashboard.applyFilters();
                }
            });
        }
    }
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 APP STARTING - DOMContentLoaded fired');
    new EduApp();
});