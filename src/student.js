// src/student.js - COMPLETE REWRITE WITH NO SPELL-CHECK
// Enhanced version with writing tasks support + NO HINTS + STRICT GRADING
class StudentDashboard {
constructor(authManager) {
    this.authManager = authManager;
    this.currentUser = authManager.getCurrentUser();
    this.availableAssessments = this.loadAvailableAssessments();
    this.mySubmissions = []; // ✅ Initialize empty, load async
    this.currentAssessment = null;
    this.currentAnswers = {};
    this.assessmentTimer = null;
    this.timeRemaining = 0;
    this.reportCardGenerator = new window.ReportCardGenerator(authManager);
    
    // ✅ Load submissions asynchronously
    this.initializeSubmissions();
}

// 🆕 ADD THIS NEW METHOD RIGHT AFTER CONSTRUCTOR (after line 15)
async initializeSubmissions() {
    console.log('📊 Loading submissions from file system...');
    this.mySubmissions = await this.loadMySubmissions();
    console.log(`✅ Loaded ${this.mySubmissions.length} submissions`);
    // Refresh dashboard if already rendered
    const appElement = document.getElementById('app');
    if (appElement && appElement.innerHTML.includes('dashboard-container')) {
        this.refreshDashboard();
    }
}
    loadAvailableAssessments() {
        try {
            const saved = localStorage.getItem(`imported_assessments_${this.currentUser.id}`);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading assessments:', error);
            return [];
        }
    }

async loadMySubmissions() {
    try {
        console.log('📥 Fetching submissions for user:', this.currentUser.id);
        const result = await window.electronAPI.getStudentSubmissions(this.currentUser.id);
        
        if (result.success) {
            console.log(`✅ Successfully loaded ${result.submissions.length} submissions`);
            return result.submissions;
        } else {
            console.warn('⚠️ Failed to load submissions:', result.message);
            return [];
        }
    } catch (error) {
        console.error('❌ Error loading submissions:', error);
        return [];
    }
}
async saveMySubmissions() {
    console.log('💾 Saving submissions to file system...');
    let savedCount = 0;
    let failedCount = 0;
    
    for (const submission of this.mySubmissions) {
        try {
            const result = await window.electronAPI.saveSubmission(submission);
            if (result.success) {
                savedCount++;
                console.log(`✅ Saved submission ${submission.id}`);
            } else {
                failedCount++;
                console.error(`❌ Failed to save submission ${submission.id}:`, result.message);
            }
        } catch (error) {
            failedCount++;
            console.error(`❌ Error saving submission ${submission.id}:`, error);
        }
    }
    
    console.log(`📊 Save complete: ${savedCount} saved, ${failedCount} failed`);
    
    if (failedCount > 0) {
        alert(`⚠️ Warning: ${failedCount} submission(s) failed to save. Please contact your teacher if this persists.`);
    }
}
    importAssessment(assessmentData) {
        try {
            if (!assessmentData.id || !assessmentData.title || !assessmentData.questions) {
                throw new Error('Invalid assessment format - missing required fields');
            }

            if (!Array.isArray(assessmentData.questions) || assessmentData.questions.length === 0) {
                throw new Error('Assessment must contain at least one question');
            }

            assessmentData.importedAt = new Date().toISOString();
            assessmentData.importedBy = this.currentUser.id;
            
            const existingIndex = this.availableAssessments.findIndex(a => a.id === assessmentData.id);
            
            if (existingIndex >= 0) {
                if (!confirm(`Assessment "${assessmentData.title}" already exists. Do you want to update it with the new version?`)) {
                    return false;
                }
                this.availableAssessments[existingIndex] = assessmentData;
            } else {
                this.availableAssessments.push(assessmentData);
            }
            
            localStorage.setItem(`imported_assessments_${this.currentUser.id}`, JSON.stringify(this.availableAssessments));
            
            return true;
        } catch (error) {
            console.error('Error importing assessment:', error);
            return false;
        }
    }

    showImportDialog() {
        const importHtml = `
            <div class="assessment-modal" id="importModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h4>📥 Import Assessment</h4>
                        <button type="button" class="close-modal" onclick="studentDashboard.closeModal()">&times;</button>
                    </div>
                    
                    <div class="modal-body">
                        <div class="import-simple">
                            <div class="import-instructions">
                                <p>Select an assessment JSON file exported by your teacher to import it.</p>
                            </div>
                            
                            <div class="file-import-area">
                                <div class="import-icon">📁</div>
                                <h5>Choose Assessment File</h5>
                                <p>Select the JSON file that your teacher shared with you</p>
                                
                                <input type="file" id="assessmentFileInput" accept=".json" class="hidden-file-input">
                                <button class="btn btn-primary btn-large" onclick="document.getElementById('assessmentFileInput').click()">
                                    🗂️ Browse for File
                                </button>
                            </div>
                            
                            <div class="import-help">
                                <h6>💡 Help</h6>
                                <ul>
                                    <li>Ask your teacher to export the assessment and share the JSON file with you</li>
                                    <li>The file should have a .json extension</li>
                                    <li>Make sure the file is not corrupted</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', importHtml);
        this.bindImportEvents();
    }

    bindImportEvents() {
        const fileInput = document.getElementById('assessmentFileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleFileSelection(e.target.files[0]);
            });
        }
    }

    handleFileSelection(file) {
        if (!file) return;
        
        if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
            alert('Please select a valid JSON file exported by your teacher.');
            return;
        }
        
        const reader = new FileReader();
reader.onload = async (e) => { // ✅ Add async
    try {
        const assessmentData = JSON.parse(e.target.result);
        if (this.importAssessment(assessmentData)) {
            alert(`Assessment "${assessmentData.title}" imported successfully!`);
            this.closeModal();
            await this.refreshDashboard(); // ✅ Add await
        } else {
                    alert('Failed to import assessment. Please check if this is a valid assessment file.');
                }
            } catch (error) {
                alert('Invalid file format. Please make sure you selected the correct JSON file exported by your teacher.');
                console.error('File import error:', error);
            }
        };
        
        reader.onerror = () => {
            alert('Error reading file. Please try again.');
        };
        
        reader.readAsText(file);
    }

    deleteImportedAssessment(assessmentId) {
        const submission = this.mySubmissions.find(s => s.assessmentId === assessmentId);
        
        if (submission) {
            alert('🔒 Cannot Delete Completed Assessment\n\nThis assessment has already been completed and submitted. Completed assessments cannot be deleted to maintain your academic record integrity.\n\nYour results and submission history must be preserved.');
        } else {
            alert('🔒 Cannot Delete Assessment\n\nAssessments cannot be deleted once imported. This ensures:\n\n• Academic integrity is maintained\n• Your teacher can track assigned work\n• Assessment records remain complete\n\nIf you need to remove an assessment, please contact your teacher.');
        }
        return;
    }

async refreshDashboard() { // ✅ Add async
    console.log('🔄 Refreshing dashboard...');
    this.availableAssessments = this.loadAvailableAssessments();
    this.mySubmissions = await this.loadMySubmissions(); // ✅ Add this line with await
    document.getElementById('app').innerHTML = this.render();
    this.bindEvents();
    console.log('✅ Dashboard refreshed');
}
render() {
    return `
        <div class="dashboard-container animate__animated animate__fadeIn">
            <div class="dashboard-header">
                <div>
                    <h1>👨‍🎓 Welcome, ${this.currentUser.name}</h1>
                    <p>Student Dashboard - ${this.currentUser.grade || 'Grade Not Set'} - Import and take your assessments</p>
                </div>
                <button id="logoutBtn" class="btn btn-outline-light">
                    🚪 Logout
                </button>
            </div>
            
            <div class="dashboard-nav">
                <button class="nav-btn active" data-section="overview">📊 Overview</button>
                <button class="nav-btn" data-section="assessments">📝 Available Assessments</button>
                <button class="nav-btn" data-section="results">📈 My Results</button>
                <button class="nav-btn" data-section="history">📚 Assessment History</button>
            </div>

            <div class="dashboard-content">
                <div id="overview-section" class="content-section active">
                    ${this.renderOverview()}
                </div>
                
                <div id="assessments-section" class="content-section">
                    ${this.renderAvailableAssessments()}
                </div>
                
                <div id="results-section" class="content-section">
                    ${this.renderMyResults()}
                </div>
                
                <div id="history-section" class="content-section">
                    ${this.renderHistory()}
                </div>
            </div>
        </div>
    `;
}
    renderOverview() {
        const totalAssessments = this.availableAssessments.length;
        const completedAssessments = this.mySubmissions.length;
        const pendingAssessments = Math.max(0, totalAssessments - completedAssessments);
        const averageScore = this.calculateAverageScore();

        return `
            <div class="overview-cards">
                <div class="stat-card">
                    <div class="stat-icon">📝</div>
                    <div class="stat-info">
                        <h3>${totalAssessments}</h3>
                        <p>Imported Assessments</p>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">✅</div>
                    <div class="stat-info">
                        <h3>${completedAssessments}</h3>
                        <p>Completed</p>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">⏳</div>
                    <div class="stat-info">
                        <h3>${pendingAssessments}</h3>
                        <p>Pending</p>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">🏆</div>
                    <div class="stat-info">
                        <h3>${averageScore}%</h3>
                        <p>Average Score</p>
                    </div>
                </div>
            </div>

            <div class="recent-activity">
                <h3>Recent Assessments</h3>
                <div class="assessment-list">
                    ${this.availableAssessments.slice(0, 3).map(assessment => {
                        const submission = this.mySubmissions.find(s => s.assessmentId === assessment.id);
                        return `
                            <div class="assessment-item">
                                <div class="assessment-info">
                                    <h4>${assessment.title}</h4>
                                    <p>${assessment.type ? assessment.type.toUpperCase() : 'ASSESSMENT'} • ${assessment.questions.length} questions • by ${assessment.teacherName || 'Teacher'}</p>
                                </div>
                                <div class="assessment-status">
                                    ${submission ? 
                                        `<span class="status completed">✅ Completed - ${submission.score}/${submission.totalMarks}</span>` :
                                        `<button class="btn btn-sm btn-primary" onclick="studentDashboard.startAssessment('${assessment.id}')">Start Assessment</button>`
                                    }
                                </div>
                            </div>
                        `;
                    }).join('') || '<p>No assessments imported yet. <button class="btn btn-sm btn-success" onclick="studentDashboard.showImportDialog()">Import Assessment</button></p>'}
                </div>
            </div>

            ${totalAssessments === 0 ? `
                <div class="import-prompt">
                    <h3>📥 Get Started</h3>
                    <p>Import assessments from your teachers to begin taking tests and exams.</p>
                    <button class="btn btn-success" onclick="studentDashboard.showImportDialog()">
                        Import Your First Assessment
                    </button>
                </div>
            ` : pendingAssessments > 0 ? `
                <div class="quick-start">
                    <h3>🚀 Quick Start</h3>
                    <p>You have ${pendingAssessments} pending assessment${pendingAssessments > 1 ? 's' : ''}. Ready to get started?</p>
                    <button class="btn btn-success" onclick="document.querySelector('[data-section=\"assessments\"]').click()">
                        View All Assessments
                    </button>
                </div>
            ` : `
                <div class="all-completed-notice">
                    <div class="notice-icon">🎉</div>
                    <h3>All Assessments Completed!</h3>
                    <p>Great job! You've completed all imported assessments. Import more assessments to continue learning.</p>
                    <button class="btn btn-success" onclick="studentDashboard.showImportDialog()">
                        📥 Import More Assessments
                    </button>
                </div>
            `}
        `;
    }

    renderAvailableAssessments() {
        return `
            <div class="available-assessments">
                <div class="assessments-header">
                    <h3>📝 Available Assessments</h3>
                    <div class="header-controls">
                        <button class="btn btn-success" onclick="studentDashboard.showImportDialog()">
                            📥 Import New Assessment
                        </button>
                    </div>
                </div>
                
                <div class="assessments-filter">
                    <select id="teacherFilter" class="form-select">
                        <option value="">All Teachers</option>
                        ${this.getUniqueTeachers().map(teacher => `<option value="${teacher}">${teacher}</option>`).join('')}
                    </select>
                    
                    <select id="typeFilter" class="form-select">
                        <option value="">All Types</option>
                        <option value="test">Test</option>
                        <option value="quiz">Quiz</option>
                        <option value="exam">Exam</option>
                        <option value="classwork">Classwork</option>
                    </select>
                </div>
                
                <div class="assessments-grid">
                    ${this.availableAssessments.map(assessment => {
                        const submission = this.mySubmissions.find(s => s.assessmentId === assessment.id);
                        return `
                            <div class="assessment-card ${submission ? 'completed-assessment' : ''}" data-teacher="${assessment.teacherName || 'Unknown'}" data-type="${assessment.type || 'unknown'}">
                                <div class="card-header">
                                    <h4>${assessment.title}</h4>
                                    <span class="assessment-type">${assessment.type ? assessment.type.toUpperCase() : 'ASSESSMENT'}</span>
                                </div>
                                
                                <div class="card-info">
                                    <p><strong>Questions:</strong> ${assessment.questions.length}</p>
                                    <p><strong>Teacher:</strong> ${assessment.teacherName || 'Unknown'}</p>
                                    <p><strong>Total Marks:</strong> ${assessment.totalMarks || 'N/A'}</p>
                                    <p><strong>Imported:</strong> ${window.Utils.formatDate(assessment.importedAt)}</p>
                                </div>
                                
                                ${submission ? `
                                    <div class="completion-badge">
                                        <span class="badge-icon">✅</span>
                                        <div class="badge-info">
                                            <strong>Completed</strong>
                                            <p>Score: ${submission.score}/${submission.totalMarks} (${Math.round((submission.score / submission.totalMarks) * 100)}%)</p>
                                            <p class="completion-date">Submitted: ${window.Utils.formatDate(submission.submittedAt)}</p>
                                        </div>
                                    </div>
                                ` : ''}
                                
                                <div class="card-actions">
                                    ${submission ? `
                                        <button class="btn btn-primary btn-full-width" onclick="studentDashboard.viewDetailedResults('${submission.id}')">
                                            📊 View Results
                                        </button>
                                        <div class="no-retake-notice">
                                            <span class="notice-icon">🔒</span>
                                            <span class="notice-text">Assessment completed - No retakes allowed</span>
                                        </div>
                                    ` : `
                                        <button class="btn btn-primary btn-full-width" onclick="studentDashboard.startAssessment('${assessment.id}')">
                                            ▶️ Start Assessment
                                        </button>
                                        <div class="assessment-info-notice">
                                            <span class="info-icon">ℹ️</span>
                                            <span class="info-text">Once started, this assessment cannot be deleted</span>
                                        </div>
                                    `}
                                </div>
                            </div>
                        `;
                    }).join('') || '<p class="no-assessments">No assessments imported yet. Click the Import button to get started!</p>'}
                </div>
            </div>
        `;
    }

    getUniqueTeachers() {
        return [...new Set(this.availableAssessments.map(a => a.teacherName || 'Unknown'))];
    }

    renderMyResults() {
        return `
            <div class="my-results">
                <div class="results-header-section">
                    <h3>📈 My Results</h3>
                    ${this.mySubmissions.length > 0 ? `
                        <div class="report-card-actions">
                            <button class="btn btn-primary" onclick="studentDashboard.viewReportCard()">
                                📋 View Complete Report Card
                            </button>
                            <button class="btn btn-success" onclick="studentDashboard.exportReportCard()">
                                💾 Export Report Card
                            </button>
                            <button class="btn btn-info" onclick="studentDashboard.printReportCard()">
                                🖨️ Print Report Card
                            </button>
                        </div>
                    ` : ''}
                </div>
                
                <div class="results-list">
                    ${this.mySubmissions.map(submission => {
                        const percentage = Math.round((submission.score / submission.totalMarks) * 100);
                        return `
                            <div class="result-item">
                                <div class="result-info">
                                    <h4>${submission.assessmentTitle}</h4>
                                    <p>Submitted: ${window.Utils.formatDate(submission.submittedAt)}</p>
                                </div>
                                <div class="result-score">
                                    <span class="score">${submission.score}/${submission.totalMarks}</span>
                                    <span class="percentage ${percentage >= 80 ? 'excellent' : percentage >= 70 ? 'good' : percentage >= 60 ? 'average' : 'poor'}">${percentage}%</span>
                                </div>
                                <div class="result-actions">
                                    <button class="btn btn-sm btn-primary" onclick="studentDashboard.viewDetailedResults('${submission.id}')">
                                        View Details
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('') || '<p>No results yet. Complete an assessment to see your scores here!</p>'}
                </div>
            </div>
        `;
    }

    renderHistory() {
        return `
            <div class="assessment-history">
                <h3>📚 Assessment History</h3>
                <div class="history-info-banner">
                    <span class="banner-icon">ℹ️</span>
                    <p>All imported assessments are permanent and cannot be deleted. This maintains academic integrity and record keeping.</p>
                </div>
                <div class="history-list">
                    ${this.availableAssessments.map(assessment => {
                        const submission = this.mySubmissions.find(s => s.assessmentId === assessment.id);
                        return `
                            <div class="history-item ${submission ? 'completed-history-item' : ''}">
                                <div class="history-info">
                                    <h4>${assessment.title}</h4>
                                    <p>${assessment.type ? assessment.type.toUpperCase() : 'ASSESSMENT'} • Imported: ${window.Utils.formatDate(assessment.importedAt)}</p>
                                    ${submission ? `<p class="completion-badge-small">✅ Completed - Score: ${submission.score}/${submission.totalMarks}</p>` : '<p class="pending-badge-small">⏳ Not yet taken</p>'}
                                </div>
                                <div class="history-actions">
                                    <button class="btn btn-sm btn-info" onclick="studentDashboard.previewAssessment('${assessment.id}')">
                                        👁️ Preview
                                    </button>
                                    ${submission ? `
                                        <button class="btn btn-sm btn-primary" onclick="studentDashboard.viewDetailedResults('${submission.id}')">
                                            📊 View Results
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                        `;
                    }).join('') || '<p>No assessment history yet.</p>'}
                </div>
            </div>
        `;
    }

    calculateAverageScore() {
        if (this.mySubmissions.length === 0) return 0;
        const total = this.mySubmissions.reduce((sum, sub) => sum + (sub.score / sub.totalMarks) * 100, 0);
        return Math.round(total / this.mySubmissions.length);
    }

    getGradeLetter(percentage) {
        return window.Utils.calculateGrade(percentage);
    }

    startAssessment(assessmentId) {
        const assessment = this.availableAssessments.find(a => a.id === assessmentId);
        if (!assessment) {
            alert('Assessment not found.');
            return;
        }

        const existingSubmission = this.mySubmissions.find(s => s.assessmentId === assessmentId);
        if (existingSubmission) {
            alert('⚠️ You have already completed this assessment. Retakes are not allowed.\n\nYou can view your results from the "Available Assessments" or "My Results" section.');
            return;
        }

        this.currentAssessment = assessment;
        this.currentAnswers = {};
        this.timeRemaining = assessment.timeLimit ? assessment.timeLimit * 60 : Infinity;

        const pausedProgress = localStorage.getItem(`assessment_progress_${this.currentUser.id}`);
        if (pausedProgress) {
            const progress = JSON.parse(pausedProgress);
            if (progress.assessmentId === assessmentId) {
                if (confirm('You have a paused assessment. Do you want to resume?')) {
                    this.currentAnswers = progress.answers;
                    this.timeRemaining = progress.timeRemaining;
                }
                localStorage.removeItem(`assessment_progress_${this.currentUser.id}`);
            }
        }

        document.getElementById('app').innerHTML = this.renderAssessment();
        this.bindAssessmentEvents();

        if (this.assessmentTimer) {
            clearInterval(this.assessmentTimer);
            this.assessmentTimer = null;
        }

        if (this.timeRemaining !== Infinity) {
            this.assessmentTimer = setInterval(() => {
                this.timeRemaining--;
                const timerElement = document.getElementById('timerDisplay');
                if (timerElement) {
                    const minutes = Math.floor(this.timeRemaining / 60);
                    const seconds = this.timeRemaining % 60;
                    timerElement.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
                    
                    if (this.timeRemaining <= 60) {
                        timerElement.classList.add('time-warning');
                    }
                }

                if (this.timeRemaining <= 0) {
                    clearInterval(this.assessmentTimer);
                    this.assessmentTimer = null;
                    alert('Time is up! Submitting your answers...');
                    this.submitAssessment();
                }
            }, 1000);
        }
    }

    renderAssessment() {
        const totalQuestions = this.currentAssessment.questions.length;
        const answeredQuestions = Object.keys(this.currentAnswers).length;
        
        return `
            <div class="assessment-taking-container animate__animated animate__fadeIn">
                <div class="assessment-taking-header">
                    <div class="assessment-info-bar">
                        <div class="assessment-title-section">
                            <h2>${this.currentAssessment.title}</h2>
                            <span class="assessment-type-badge">${this.currentAssessment.type ? this.currentAssessment.type.toUpperCase() : 'ASSESSMENT'}</span>
                        </div>
                        
                        <div class="assessment-meta">
                            <div class="meta-item">
                                <span class="meta-label">Questions:</span>
                                <span class="meta-value">${totalQuestions}</span>
                            </div>
                            <div class="meta-item">
                                <span class="meta-label">Answered:</span>
                                <span class="meta-value" id="answeredCount">${answeredQuestions}/${totalQuestions}</span>
                            </div>
                            <div class="meta-item">
                                <span class="meta-label">Total Marks:</span>
                                <span class="meta-value">${this.currentAssessment.totalMarks || 'N/A'}</span>
                            </div>
                            ${this.currentAssessment.timeLimit ? `
                                <div class="meta-item timer-meta">
                                    <span class="meta-label">⏱️ Time Left:</span>
                                    <span class="meta-value timer-display" id="timerDisplay">${Math.floor(this.timeRemaining / 60)}:${this.timeRemaining % 60 < 10 ? '0' : ''}${this.timeRemaining % 60}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    ${this.currentAssessment.instructions ? `
                        <div class="assessment-instructions">
                            <h4>📋 Instructions:</h4>
                            <p>${this.currentAssessment.instructions}</p>
                        </div>
                    ` : ''}
                    
                    <div class="assessment-controls-bar">
                        <button class="btn btn-secondary" onclick="studentDashboard.pauseAssessment()">
                            ⏸️ Pause & Save Progress
                        </button>
                        <button class="btn btn-danger" onclick="studentDashboard.exitAssessment()">
                            ❌ Exit Without Saving
                        </button>
                        <button class="btn btn-success btn-large" onclick="studentDashboard.submitAssessment()">
                            ✅ Submit Assessment
                        </button>
                    </div>
                </div>
                
                <div class="assessment-questions-container">
                    ${this.currentAssessment.questions.map((question, index) => this.renderQuestionCard(question, index)).join('')}
                </div>
                
                <div class="assessment-footer">
                    <div class="progress-summary">
                        <p>You have answered <strong id="footerAnsweredCount">${answeredQuestions}</strong> out of <strong>${totalQuestions}</strong> questions</p>
                    </div>
                    <button class="btn btn-success btn-large" onclick="studentDashboard.submitAssessment()">
                        ✅ Submit Assessment
                    </button>
                </div>
            </div>
        `;
    }

    renderQuestionCard(question, index) {
        if (question.type === 'writing') {
            return this.renderWritingTaskCard(question, index);
        } else if (question.type === 'objective') {
            return this.renderObjectiveQuestionCard(question, index);
        } else if (question.type === 'theory') {
            return this.renderTheoryQuestionCard(question, index);
        }
    }

    renderObjectiveQuestionCard(question, index) {
        return `
            <div class="assessment-question-card objective" data-question-id="${question.id}">
                <div class="question-card-header">
                    <div class="question-number-badge">
                        <span class="question-num">Q${index + 1}</span>
                        <span class="question-type-icon">📘</span>
                    </div>
                    <div class="question-marks-badge">
                        <span>${question.marks} ${question.marks === 1 ? 'mark' : 'marks'}</span>
                    </div>
                </div>
                
                <div class="question-content">
                    <p class="question-text">${question.text}</p>
                    
                    <div class="options-container">
                        ${question.options.map(option => `
                            <label class="option-label ${this.currentAnswers[question.id] === option.label ? 'selected' : ''}">
                                <input type="radio" 
                                       name="q_${question.id}" 
                                       value="${option.label}" 
                                       data-question-id="${question.id}"
                                       ${this.currentAnswers[question.id] === option.label ? 'checked' : ''}>
                                <span class="option-marker">${option.label}</span>
                                <span class="option-text">${option.text}</span>
                                <span class="option-checkmark">✓</span>
                            </label>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    renderTheoryQuestionCard(question, index) {
        return `
            <div class="assessment-question-card theory" data-question-id="${question.id}">
                <div class="question-card-header">
                    <div class="question-number-badge">
                        <span class="question-num">Q${index + 1}</span>
                        <span class="question-type-icon">✏️</span>
                    </div>
                    <div class="question-marks-badge">
                        <span>${question.marks} ${question.marks === 1 ? 'mark' : 'marks'}</span>
                    </div>
                </div>
                
                <div class="question-content">
                    <p class="question-text">${question.text}</p>
                    
                    <div class="theory-answer-container">
                        <textarea class="theory-textarea" 
                                  data-question-id="${question.id}" 
                                  spellcheck="false"
                                  autocorrect="off"
                                  autocomplete="off"
                                  autocapitalize="off"
                                  data-gramm="false"
                                  data-gramm_editor="false"
                                  data-enable-grammarly="false"
                                  placeholder="Type your answer here... (No spell-check provided)"
                                  rows="8">${this.currentAnswers[question.id] || ''}</textarea>
                        <div class="textarea-footer">
                            <div class="word-count-display">
                                <span class="word-count-icon">📝</span>
                                <span id="wordCount_${question.id}" class="word-count-text">0 words</span>
                            </div>
                            <div class="expected-length-hint">
                                <span>Expected: ${question.expectedLength || 'medium'} response</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderWritingTaskCard(question, index) {
        const writingType = question.writingType || 'narrative_essay';
        const wordCount = question.wordCount || { min: 250, recommended: 450, max: 600 };
        const typeInfo = this.getWritingTypeInfo(writingType);
        
        return `
            <div class="assessment-question-card writing-task" data-question-id="${question.id}">
                <div class="question-card-header">
                    <div class="question-number-badge">
                        <span class="question-num">Q${index + 1}</span>
                        <span class="question-type-icon">${typeInfo.icon}</span>
                    </div>
                    <div class="question-marks-badge">
                        <span>${question.marks} marks (WAEC COEM)</span>
                    </div>
                </div>
                
                <div class="question-content">
                    <div class="writing-task-header">
                        <h4>${typeInfo.name}</h4>
                        <span class="writing-type-badge">${typeInfo.badge}</span>
                    </div>
                    
                    <p class="question-text">${question.text}</p>
                    
                    ${question.additionalInstructions ? `
                        <div class="additional-instructions">
                            <strong>Additional Instructions:</strong>
                            <p>${question.additionalInstructions}</p>
                        </div>
                    ` : ''}
                    
                    <div class="word-count-requirements">
                        <span class="requirement-label">📝 Word Count:</span>
                        <span class="requirement-value">${wordCount.min} - ${wordCount.max} words (Recommended: ${wordCount.recommended})</span>
                    </div>
                    
                    <div class="writing-answer-container">
                        <textarea class="writing-textarea" 
                                  data-question-id="${question.id}" 
                                  spellcheck="false"
                                  autocorrect="off"
                                  autocomplete="off"
                                  autocapitalize="off"
                                  data-gramm="false"
                                  data-gramm_editor="false"
                                  data-enable-grammarly="false"
                                  placeholder="Write your ${typeInfo.name.toLowerCase()} here... Use the Tab key for spacing. (No spell-check provided - write carefully!)"
                                  rows="15">${this.currentAnswers[question.id] || ''}</textarea>
                        <div class="textarea-footer">
                            <div class="word-count-display">
                                <span class="word-count-icon">📝</span>
                                <span id="wordCount_${question.id}" class="word-count-text">0 words</span>
                            </div>
                            <div class="word-count-status" id="wordCountStatus_${question.id}">
                                <span class="status-text">Start writing...</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="writing-tips">
                        <strong>💡 Tips:</strong>
                        <p>${typeInfo.tips}</p>
                    </div>
                </div>
            </div>
        `;
    }

    getWritingTypeInfo(writingType) {
        const types = {
            formal_letter: {
                icon: '📧',
                name: 'Formal Letter',
                badge: 'FORMAL',
                tips: 'Include sender\'s address, date, receiver\'s address, salutation, subject, body, and formal closing.'
            },
            informal_letter: {
                icon: '💌',
                name: 'Informal Letter',
                badge: 'INFORMAL',
                tips: 'Use a friendly tone. Include address, date, greeting, body, and casual closing.'
            },
            narrative_essay: {
                icon: '📖',
                name: 'Narrative Essay',
                badge: 'NARRATIVE',
                tips: 'Tell a compelling story with clear beginning, middle, and end. Use dialogue and descriptive language.'
            },
            descriptive_essay: {
                icon: '🎨',
                name: 'Descriptive Essay',
                badge: 'DESCRIPTIVE',
                tips: 'Use sensory details (sight, sound, smell, taste, touch). Create vivid imagery with figurative language.'
            },
            expository_essay: {
                icon: '📝',
                name: 'Expository Essay',
                badge: 'EXPOSITORY',
                tips: 'Explain clearly with facts and examples. Use logical organization and smooth transitions.'
            }
        };
        
        return types[writingType] || types.narrative_essay;
    }

    saveAnswer(questionId, answer) {
        this.currentAnswers[questionId] = answer;
        this.updateAnsweredCount();
    }

    updateAnsweredCount() {
        const answeredCount = Object.keys(this.currentAnswers).length;
        const totalQuestions = this.currentAssessment.questions.length;
        
        const answeredCountElements = document.querySelectorAll('#answeredCount, #footerAnsweredCount');
        answeredCountElements.forEach(el => {
            if (el.id === 'answeredCount') {
                el.textContent = `${answeredCount}/${totalQuestions}`;
            } else {
                el.textContent = answeredCount;
            }
        });
    }

    async submitAssessment() { // ✅ Add async
    if (!this.currentAssessment) {
            console.warn('No current assessment found. Cannot submit.');
            return;
        }

        const unanswered = this.currentAssessment.questions.filter(q => !this.currentAnswers[q.id]);
        if (unanswered.length > 0) {
            if (!confirm(`You have ${unanswered.length} unanswered question(s). Do you want to submit anyway?`)) {
                return;
            }
        }

        if (this.assessmentTimer) {
            clearInterval(this.assessmentTimer);
            this.assessmentTimer = null;
        }

        let score = 0;
        const totalMarks = this.currentAssessment.questions.reduce((sum, q) => sum + q.marks, 0);

        this.currentAssessment.questions.forEach(question => {
            const userAnswer = this.currentAnswers[question.id];
            let questionScore = 0;

            if (question.type === 'objective') {
                questionScore = userAnswer === question.correctAnswer ? question.marks : 0;
            } else if (question.type === 'theory') {
                questionScore = window.Utils.gradeTheoryAnswer(userAnswer || '', question.markingScheme || {}, question.marks).score;
            } else if (question.type === 'writing') {
                // Grade writing task using WritingGrader
                if (window.WritingGrader) {
                    const grader = new window.WritingGrader();
                    const gradingResult = grader.gradeWriting(userAnswer || '', question);
                    questionScore = gradingResult.totalScore;
                } else {
                    console.warn('WritingGrader not found. Writing task not graded.');
                    questionScore = 0;
                }
            }

            score += questionScore;
        });

        const submission = {
            id: window.Utils.generateId(),
            assessmentId: this.currentAssessment.id,
            assessmentTitle: this.currentAssessment.title,
            userId: this.currentUser.id, // 🆕 CRITICAL: Add this line!
            submittedAt: new Date().toISOString(),
            answers: this.currentAnswers,
            score: score,
            totalMarks: totalMarks,
            questions: this.currentAssessment.questions.map(q => ({
                id: q.id,
                type: q.type,
                writingType: q.writingType,
                text: q.text,
                options: q.options,
                correctAnswer: q.correctAnswer,
                markingScheme: q.markingScheme,
                marks: q.marks,
                sampleAnswer: q.sampleAnswer,
                wordCount: q.wordCount,
                rubric: q.rubric
            }))
        };

        const existingIndex = this.mySubmissions.findIndex(s => s.assessmentId === submission.assessmentId);
        if (existingIndex >= 0) {
            this.mySubmissions[existingIndex] = submission;
        } else {
            this.mySubmissions.push(submission);
        }

console.log('💾 Saving submission to file system...');
await this.saveMySubmissions(); // ✅ Add await
console.log('✅ Submission saved successfully');

this.showResults(submission);    }

    showResults(submission) {
        const percentage = Math.round((submission.score / submission.totalMarks) * 100);
        const performanceClass = percentage >= 90 ? 'excellent' : percentage >= 80 ? 'good' : percentage >= 70 ? 'average' : percentage >= 60 ? 'below-average' : 'poor';
        
        const totalQuestions = submission.questions.length;
        const objectiveQuestions = submission.questions.filter(q => q.type === 'objective');
        const theoryQuestions = submission.questions.filter(q => q.type === 'theory');
        const writingTasks = submission.questions.filter(q => q.type === 'writing');
        
        let correctObjective = 0;
        objectiveQuestions.forEach(q => {
            if (submission.answers[q.id] === q.correctAnswer) correctObjective++;
        });

        const resultsHtml = `
            <div class="results-celebration-container animate__animated animate__fadeIn">
                <div class="celebration-background ${performanceClass}">
                    <div class="celebration-particle"></div>
                    <div class="celebration-particle"></div>
                    <div class="celebration-particle"></div>
                    <div class="celebration-particle"></div>
                    <div class="celebration-particle"></div>
                    <div class="celebration-particle"></div>
                </div>
                
                <div class="results-main-card">
                    <div class="results-card-header ${performanceClass}">
                        <div class="header-decoration">
                            <div class="decoration-circle"></div>
                            <div class="decoration-circle"></div>
                            <div class="decoration-circle"></div>
                        </div>
                        <div class="results-icon-container">
                            <div class="results-icon ${performanceClass}">
                                ${percentage >= 90 ? '🏆' : percentage >= 80 ? '🌟' : percentage >= 70 ? '👍' : percentage >= 60 ? '📚' : '💪'}
                            </div>
                        </div>
                        <h1 class="results-title">Assessment Complete!</h1>
                        <p class="results-subtitle">${submission.assessmentTitle}</p>
                    </div>
                    
                    <div class="results-card-body">
                        <div class="score-display-section">
                            <div class="score-circle-wrapper">
                                <svg class="score-svg" viewBox="0 0 200 200">
                                    <defs>
                                        <linearGradient id="scoreGradient-${performanceClass}" x1="0%" y1="0%" x2="100%" y2="100%">
                                            <stop offset="0%" class="gradient-start-${performanceClass}" />
                                            <stop offset="100%" class="gradient-end-${performanceClass}" />
                                        </linearGradient>
                                    </defs>
                                    <circle class="score-bg-circle" cx="100" cy="100" r="85" />
                                    <circle class="score-progress-circle ${performanceClass}" 
                                            cx="100" cy="100" r="85"
                                            stroke="url(#scoreGradient-${performanceClass})"
                                            stroke-dasharray="${(percentage / 100) * 534.07} 534.07"
                                            transform="rotate(-90 100 100)" />
                                </svg>
                                <div class="score-content">
                                    <div class="percentage-display ${performanceClass}">
                                        <span class="percentage-number">${percentage}</span>
                                        <span class="percentage-symbol">%</span>
                                    </div>
                                    <div class="score-fraction">
                                        <span>${submission.score}</span>
                                        <span class="fraction-divider">/</span>
                                        <span>${submission.totalMarks}</span>
                                    </div>
                                    <div class="score-label">marks</div>
                                </div>
                            </div>
                            
                            <div class="performance-message-box ${performanceClass}">
                                <h2 class="performance-title">
                                    ${percentage >= 90 ? '🎉 Outstanding Performance!' : 
                                      percentage >= 80 ? '⭐ Excellent Work!' : 
                                      percentage >= 70 ? '👍 Good Job!' : 
                                      percentage >= 60 ? '📖 Keep Improving!' : 
                                      '💪 Don\'t Give Up!'}
                                </h2>
                                <p class="performance-description">
                                    ${percentage >= 90 ? 'Exceptional! You\'ve demonstrated mastery of the subject. Your dedication and hard work have truly paid off!' : 
                                      percentage >= 80 ? 'Great work! You have a strong grasp of the material. Just a bit more practice and you\'ll be at the top!' : 
                                      percentage >= 70 ? 'Well done! You\'re on the right track. Review the areas you missed and you\'ll improve even further.' : 
                                      percentage >= 60 ? 'You\'re making progress. Focus on understanding the key concepts and practice more regularly.' : 
                                      'Every expert was once a beginner. Review the material carefully, seek help from your teacher, and try again!'}
                                </p>
                            </div>
                        </div>
                        
                        <div class="results-stats-grid">
                            <div class="stat-box">
                                <div class="stat-icon">📝</div>
                                <div class="stat-content">
                                    <div class="stat-value">${totalQuestions}</div>
                                    <div class="stat-label">Total Questions</div>
                                </div>
                            </div>
                            
                            <div class="stat-box">
                                <div class="stat-icon">✅</div>
                                <div class="stat-content">
                                    <div class="stat-value">${correctObjective}/${objectiveQuestions.length}</div>
                                    <div class="stat-label">Objective Correct</div>
                                </div>
                            </div>
                            
                            <div class="stat-box">
                                <div class="stat-icon">✏️</div>
                                <div class="stat-content">
                                    <div class="stat-value">${theoryQuestions.length}</div>
                                    <div class="stat-label">Theory Questions</div>
                                </div>
                            </div>
                            
                            <div class="stat-box">
                                <div class="stat-icon">📄</div>
                                <div class="stat-content">
                                    <div class="stat-value">${writingTasks.length}</div>
                                    <div class="stat-label">Writing Tasks</div>
                                </div>
                            </div>
                            
                            <div class="stat-box">
                                <div class="stat-icon">🎯</div>
                                <div class="stat-content">
                                    <div class="stat-value">${this.getGradeLetter(percentage)}</div>
                                    <div class="stat-label">Grade</div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="performance-insights">
                            <h3 class="insights-title">📊 Performance Insights</h3>
                            <div class="insights-grid">
                                <div class="insight-item ${objectiveQuestions.length > 0 && (correctObjective / objectiveQuestions.length) >= 0.8 ? 'positive' : objectiveQuestions.length > 0 && (correctObjective / objectiveQuestions.length) < 0.6 ? 'needs-work' : 'neutral'}">
                                    <div class="insight-icon">
                                        ${objectiveQuestions.length > 0 && (correctObjective / objectiveQuestions.length) >= 0.8 ? '💚' : 
                                          objectiveQuestions.length > 0 && (correctObjective / objectiveQuestions.length) < 0.6 ? '🔴' : '🟡'}
                                    </div>
                                    <div class="insight-text">
                                        <strong>Multiple Choice:</strong> 
                                        ${objectiveQuestions.length > 0 ? 
                                          (correctObjective / objectiveQuestions.length) >= 0.8 ? 'Excellent accuracy!' : 
                                          (correctObjective / objectiveQuestions.length) >= 0.6 ? 'Good, but room to improve' : 
                                          'Review these concepts more' : 'No objective questions'}
                                    </div>
                                </div>
                                
                                <div class="insight-item neutral">
                                    <div class="insight-icon">📝</div>
                                    <div class="insight-text">
                                        <strong>Written Answers:</strong> 
                                        ${theoryQuestions.length > 0 ? 'Check detailed results for feedback' : 'No theory questions in this assessment'}
                                    </div>
                                </div>
                                
                                ${writingTasks.length > 0 ? `
                                    <div class="insight-item neutral">
                                        <div class="insight-icon">✏️</div>
                                        <div class="insight-text">
                                            <strong>Writing Tasks:</strong> 
                                            ${writingTasks.length} task(s) graded with WAEC COEM criteria
                                        </div>
                                    </div>
                                ` : ''}
                                
                                <div class="insight-item positive">
                                    <div class="insight-icon">⏰</div>
                                    <div class="insight-text">
                                        <strong>Completion:</strong> Submitted successfully at ${new Date(submission.submittedAt).toLocaleTimeString()}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="results-actions-section">
                            <button class="results-btn btn-primary-large" onclick="studentDashboard.viewDetailedResults('${submission.id}')">
                                <span class="btn-icon">📊</span>
                                <span class="btn-text">
                                    <span class="btn-title">View Detailed Results</span>
                                    <span class="btn-subtitle">See question-by-question breakdown</span>
                                </span>
                            </button>
                            
                            <div class="secondary-actions">
                                <button class="results-btn btn-secondary-action" onclick="studentDashboard.retakeAssessment('${submission.assessmentId}')">
                                    <span class="btn-icon">🔄</span>
                                    <span class="btn-text-simple">Retake Assessment</span>
                                </button>
                                
                                <button class="results-btn btn-secondary-action" onclick="studentDashboard.returnToDashboard()">
                                    <span class="btn-icon">🏠</span>
                                    <span class="btn-text-simple">Return to Dashboard</span>
                                </button>
                            </div>
                        </div>
                        
                        <div class="motivational-section">
                            <div class="quote-container">
                                <div class="quote-icon">"</div>
                                <p class="quote-text">
                                    ${percentage >= 90 ? 'Excellence is not a destination; it is a continuous journey that never ends. - Brian Tracy' :
                                      percentage >= 80 ? 'Success is the sum of small efforts repeated day in and day out. - Robert Collier' :
                                      percentage >= 70 ? 'The expert in anything was once a beginner. - Helen Hayes' :
                                      percentage >= 60 ? 'Don\'t watch the clock; do what it does. Keep going. - Sam Levenson' :
                                      'It does not matter how slowly you go as long as you do not stop. - Confucius'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('app').innerHTML = resultsHtml;
    }

    viewDetailedResults(submissionId) {
        const submission = this.mySubmissions.find(s => s.id === submissionId);
        if (!submission) {
            alert('Could not find submission details.');
            this.returnToDashboard();
            return;
        }

        let questions = submission.questions;
        if (!questions || questions.length === 0) {
            const assessment = this.availableAssessments.find(a => a.id === submission.assessmentId);
            if (!assessment) {
                alert('Detailed results not available - assessment data could not be found.');
                this.returnToDashboard();
                return;
            }
            questions = assessment.questions;
        }

        const percentage = Math.round((submission.score / submission.totalMarks) * 100);
        const performanceClass = percentage >= 90 ? 'excellent' : percentage >= 80 ? 'good' : percentage >= 70 ? 'average' : percentage >= 60 ? 'below-average' : 'poor';
        
        const questionsHtml = questions.map((question, index) => {
            const userAnswer = submission.answers[question.id];
            
            if (question.type === 'objective') {
                return this.renderObjectiveResultCard(question, userAnswer, index);
            } else if (question.type === 'theory') {
                return this.renderTheoryResultCard(question, userAnswer, index);
            } else if (question.type === 'writing') {
                return this.renderWritingResultCard(question, userAnswer, index);
            }
            
            return '';
        }).join('');
        
        const detailedHtml = `
            <div class="assessment-modal detailed-results-modal" id="detailedResultsModal">
                <div class="modal-content large-modal">
                    <div class="modal-header detailed-results-header">
                        <div class="header-content">
                            <h4>📊 Detailed Results: ${submission.assessmentTitle}</h4>
                            <div class="score-summary-badge ${performanceClass}">
                                <span class="score-text">${submission.score}/${submission.totalMarks}</span>
                                <span class="percentage-text">${percentage}%</span>
                                <span class="grade-letter">${this.getGradeLetter(percentage)}</span>
                            </div>
                        </div>
                        <button type="button" class="close-modal" onclick="studentDashboard.closeModal()">&times;</button>
                    </div>
                    
                    <div class="modal-body detailed-results-body">
                        <div class="results-overview-card">
                            <div class="overview-stats">
                                <div class="stat-item-detailed">
                                    <div class="stat-icon">📝</div>
                                    <div class="stat-details">
                                        <span class="stat-number">${questions.length}</span>
                                        <span class="stat-label">Total Questions</span>
                                    </div>
                                </div>
                                <div class="stat-item-detailed">
                                    <div class="stat-icon">✅</div>
                                    <div class="stat-details">
                                        <span class="stat-number">${questions.filter(q => {
                                            const userAnswer = submission.answers[q.id];
                                            if (q.type === 'objective') {
                                                return userAnswer === q.correctAnswer;
                                            } else if (q.type === 'theory') {
                                                const result = window.Utils.gradeTheoryAnswer(userAnswer || '', q.markingScheme || {}, q.marks);
                                                return result.score >= (q.marks * 0.7);
                                            } else if (q.type === 'writing') {
                                                if (window.WritingGrader) {
                                                    const grader = new window.WritingGrader();
                                                    const result = grader.gradeWriting(userAnswer || '', q);
                                                    return result.percentage >= 70;
                                                }
                                                return false;
                                            }
                                            return false;
                                        }).length}</span>
                                        <span class="stat-label">Good Answers</span>
                                    </div>
                                </div>
                                <div class="stat-item-detailed">
                                    <div class="stat-icon">🎯</div>
                                    <div class="stat-details">
                                        <span class="stat-number ${performanceClass}">${percentage}%</span>
                                        <span class="stat-label">Your Score</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="questions-detailed-container">
                            ${questionsHtml}
                        </div>
                    </div>
                    
                    <div class="modal-footer detailed-results-footer">
                        <button class="btn btn-secondary" onclick="studentDashboard.closeModal()">
                            <span class="btn-icon">✖️</span>
                            Close
                        </button>
                        <div class="retake-disabled-notice">
                            <span class="lock-icon">🔒</span>
                            <span class="notice-text">Assessment completed - Retakes not allowed</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', detailedHtml);
        
        setTimeout(() => {
            document.querySelectorAll('.animate-slide-in').forEach((card, index) => {
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, index * 100);
            });
        }, 100);
    }

    renderObjectiveResultCard(question, userAnswer, index) {
        const isCorrect = userAnswer === question.correctAnswer;
        const score = isCorrect ? question.marks : 0;
        
        return `
            <div class="detailed-question-card objective-question animate-slide-in" style="opacity: 0; transform: translateY(20px);">
                <div class="question-header-detailed ${isCorrect ? 'correct-header' : 'incorrect-header'}">
                    <div class="question-number-section">
                        <span class="question-number">Question ${index + 1}</span>
                        <span class="question-type-badge">📘 Objective</span>
                    </div>
                    <div class="question-score-section">
                        <span class="score-earned ${isCorrect ? 'correct-score' : 'incorrect-score'}">
                            ${score}/${question.marks} marks
                        </span>
                        <span class="result-icon">${isCorrect ? '✅' : '❌'}</span>
                    </div>
                </div>
                
                <div class="question-body-detailed">
                    <div class="question-text-detailed">
                        <h4>Question:</h4>
                        <p>${question.text}</p>
                    </div>
                    
                    <div class="options-detailed">
                        <h4>Options:</h4>
                        <div class="options-list-detailed">
                            ${question.options.map(option => {
                                const isUserAnswer = userAnswer === option.label;
                                const isCorrectAnswer = question.correctAnswer === option.label;
                                let optionClass = '';
                                let optionIcon = '';
                                
                                if (isCorrectAnswer) {
                                    optionClass = 'correct-option';
                                    optionIcon = '✅';
                                }
                                if (isUserAnswer && !isCorrectAnswer) {
                                    optionClass = 'incorrect-option';
                                    optionIcon = '❌';
                                }
                                if (isUserAnswer && isCorrectAnswer) {
                                    optionIcon = '✅';
                                }
                                
                                return `
                                    <div class="option-detailed ${optionClass} ${isUserAnswer ? 'user-selected' : ''}">
                                        <span class="option-label-detailed">${option.label}</span>
                                        <span class="option-text-detailed">${option.text}</span>
                                        ${optionIcon ? `<span class="option-icon-detailed">${optionIcon}</span>` : ''}
                                        ${isUserAnswer && !isCorrectAnswer ? '<span class="user-choice-badge">Your Answer</span>' : ''}
                                        ${isCorrectAnswer ? '<span class="correct-answer-badge">Correct Answer</span>' : ''}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                    
                    ${!userAnswer ? `
                        <div class="no-answer-notice">
                            <span class="notice-icon">⚠️</span>
                            <span>You did not answer this question</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    renderTheoryResultCard(question, userAnswer, index) {
        const gradingResult = window.Utils.gradeTheoryAnswer(
            userAnswer || '', 
            question.markingScheme || {}, 
            question.marks
        );
        
        return `
            <div class="detailed-question-card theory-question animate-slide-in" style="opacity: 0; transform: translateY(20px);">
                <div class="question-header-detailed theory-header">
                    <div class="question-number-section">
                        <span class="question-number">Question ${index + 1}</span>
                        <span class="question-type-badge">✏️ Theory</span>
                    </div>
                    <div class="question-score-section">
                        <span class="score-earned theory-score">
                            ${gradingResult.score}/${question.marks} marks (${gradingResult.percentage}%)
                        </span>
                    </div>
                </div>
                
                <div class="question-body-detailed">
                    <div class="question-text-detailed">
                        <h4>Question:</h4>
                        <p>${question.text}</p>
                    </div>
                    
                    <div class="student-answer-section">
                        <h4>Your Answer:</h4>
                        <div class="student-answer-box">
                            ${userAnswer ? `<p>${userAnswer}</p>` : '<p class="no-answer-text">No answer provided</p>'}
                        </div>
                        ${userAnswer ? `
                            <div class="answer-stats">
                                <span class="stat-item">📝 ${userAnswer.trim().split(/\s+/).length} words</span>
                                <span class="stat-item">📊 Score: ${gradingResult.percentage}%</span>
                            </div>
                        ` : ''}
                    </div>
                    
                    ${gradingResult.feedback ? `
                        <div class="feedback-section">
                            <h4>📋 Feedback:</h4>
                            <div class="feedback-box">
                                <p>${gradingResult.feedback}</p>
                            </div>
                        </div>
                    ` : ''}
                    
                    ${gradingResult.matchedKeywords && gradingResult.matchedKeywords.length > 0 ? `
                        <div class="keywords-section">
                            <h4>🔑 Keywords Found:</h4>
                            <div class="keywords-list">
                                ${gradingResult.matchedKeywords.map(kw => 
                                    `<span class="keyword-badge">${kw}</span>`
                                ).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${question.markingScheme && question.markingScheme.acceptableAnswers && question.markingScheme.acceptableAnswers.length > 0 ? `
                        <div class="acceptable-answers-section">
                            <h4>✅ Acceptable Answers (Provided by Teacher):</h4>
                            <div class="acceptable-answers-list">
                                ${question.markingScheme.acceptableAnswers.map((answer, idx) => `
                                    <div class="acceptable-answer-item">
                                        <div class="answer-number">Answer ${idx + 1}:</div>
                                        <div class="answer-text">${answer}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${question.sampleAnswer ? `
                        <div class="sample-answer-section">
                            <h4>📖 Sample Answer:</h4>
                            <div class="sample-answer-box">
                                <p>${question.sampleAnswer}</p>
                            </div>
                        </div>
                    ` : ''}
                    
                    <div class="grading-breakdown">
                        <h4>📊 Grading Breakdown:</h4>
                        <div class="breakdown-grid">
                            <div class="breakdown-item">
                                <span class="breakdown-label">Similarity Score:</span>
                                <span class="breakdown-value">${gradingResult.similarityScore || 0}%</span>
                            </div>
                            <div class="breakdown-item">
                                <span class="breakdown-label">Keyword Score:</span>
                                <span class="breakdown-value">${gradingResult.keywordScore || 0}%</span>
                            </div>
                            <div class="breakdown-item">
                                <span class="breakdown-label">Concept Coverage:</span>
                                <span class="breakdown-value">${gradingResult.conceptScore || 0}%</span>
                            </div>
                            <div class="breakdown-item">
                                <span class="breakdown-label">Overall Score:</span>
                                <span class="breakdown-value highlight">${gradingResult.percentage}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderWritingResultCard(question, userAnswer, index) {
        let gradingResult = null;
        let annotatedText = '';
        
        if (window.WritingGrader && userAnswer) {
            const grader = new window.WritingGrader();
            gradingResult = grader.gradeWriting(userAnswer, question);
            
            // Get annotated text with error highlighting
            if (gradingResult.errors && gradingResult.errors.length > 0) {
                annotatedText = grader.getAnnotatedText(userAnswer, gradingResult.errors);
            } else {
                annotatedText = userAnswer;
            }
        }
        
        const typeInfo = this.getWritingTypeInfo(question.writingType || 'narrative_essay');
        const wordCount = userAnswer ? userAnswer.trim().split(/\s+/).filter(w => w).length : 0;
        
        // Build error list HTML
        let errorListHtml = '';
        if (gradingResult && gradingResult.errors && gradingResult.errors.length > 0) {
            const spellingErrors = gradingResult.errors.filter(e => e.category === 'spelling');
            const grammarErrors = gradingResult.errors.filter(e => e.category === 'grammar');
            const punctuationErrors = gradingResult.errors.filter(e => e.category === 'punctuation');
            
            errorListHtml = `
                <div class="errors-breakdown-section">
                    <h4>🔍 Errors Detected (${gradingResult.errors.length} total)</h4>
                    
                    <div class="error-categories-grid">
                        <div class="error-category-box spelling-box">
                            <div class="category-header">
                                <span class="category-icon">📝</span>
                                <span class="category-name">Spelling</span>
                                <span class="category-count">${spellingErrors.length}</span>
                            </div>
                            ${spellingErrors.length > 0 ? `
                                <ul class="error-list">
                                    ${spellingErrors.slice(0, 5).map(err => `
                                        <li class="error-item spelling-error">
                                            <span class="error-word">"${this.escapeHtml(err.word)}"</span>
                                            ${err.correction ? `<span class="error-arrow">→</span><span class="error-correction">"${this.escapeHtml(err.correction)}"</span>` : ''}
                                            <span class="error-message">${this.escapeHtml(err.message)}</span>
                                        </li>
                                    `).join('')}
                                    ${spellingErrors.length > 5 ? `<li class="more-errors">...and ${spellingErrors.length - 5} more</li>` : ''}
                                </ul>
                            ` : '<p class="no-errors">✓ No spelling errors</p>'}
                        </div>
                        
                        <div class="error-category-box grammar-box">
                            <div class="category-header">
                                <span class="category-icon">📖</span>
                                <span class="category-name">Grammar</span>
                                <span class="category-count">${grammarErrors.length}</span>
                            </div>
                            ${grammarErrors.length > 0 ? `
                                <ul class="error-list">
                                    ${grammarErrors.slice(0, 5).map(err => `
                                        <li class="error-item grammar-error">
                                            <span class="error-word">"${this.escapeHtml(err.word)}"</span>
                                            ${err.correction ? `<span class="error-arrow">→</span><span class="error-correction">"${this.escapeHtml(err.correction)}"</span>` : ''}
                                            <span class="error-message">${this.escapeHtml(err.message)}</span>
                                        </li>
                                    `).join('')}
                                    ${grammarErrors.length > 5 ? `<li class="more-errors">...and ${grammarErrors.length - 5} more</li>` : ''}
                                </ul>
                            ` : '<p class="no-errors">✓ No grammar errors</p>'}
                        </div>
                        
                        <div class="error-category-box punctuation-box">
                            <div class="category-header">
                                <span class="category-icon">✏️</span>
                                <span class="category-name">Punctuation</span>
                                <span class="category-count">${punctuationErrors.length}</span>
                            </div>
                            ${punctuationErrors.length > 0 ? `
                                <ul class="error-list">
                                    ${punctuationErrors.slice(0, 5).map(err => `
                                        <li class="error-item punctuation-error">
                                            <span class="error-word">"${this.escapeHtml(err.word)}"</span>
                                            ${err.correction ? `<span class="error-arrow">→</span><span class="error-correction">"${this.escapeHtml(err.correction)}"</span>` : ''}
                                            <span class="error-message">${this.escapeHtml(err.message)}</span>
                                        </li>
                                    `).join('')}
                                    ${punctuationErrors.length > 5 ? `<li class="more-errors">...and ${punctuationErrors.length - 5} more</li>` : ''}
                                </ul>
                            ` : '<p class="no-errors">✓ No punctuation errors</p>'}
                        </div>
                    </div>
                </div>
            `;
        }
        
        return `
            <div class="detailed-question-card writing-task-question animate-slide-in" style="opacity: 0; transform: translateY(20px);">
                <div class="question-header-detailed writing-header">
                    <div class="question-number-section">
                        <span class="question-number">Question ${index + 1}</span>
                        <span class="question-type-badge">${typeInfo.icon} ${typeInfo.name}</span>
                        <span class="waec-coem-badge">WAEC COEM</span>
                    </div>
                    <div class="question-score-section">
                        <span class="score-earned writing-score">
                            ${gradingResult ? `${gradingResult.totalScore}/${question.marks} marks (${gradingResult.percentage}%)` : `0/${question.marks} marks`}
                        </span>
                    </div>
                </div>
                
                <div class="question-body-detailed">
                    <div class="question-text-detailed">
                        <h4>Prompt:</h4>
                        <p>${question.text}</p>
                    </div>
                    
                    <div class="student-answer-section">
                        <h4>Your Response:</h4>
                        ${gradingResult && gradingResult.errors && gradingResult.errors.length > 0 ? `
                            <div class="error-legend">
                                <span class="legend-title">Error Highlighting:</span>
                                <span class="legend-item"><span class="legend-color spelling-legend"></span> Spelling</span>
                                <span class="legend-item"><span class="legend-color grammar-legend"></span> Grammar</span>
                                <span class="legend-item"><span class="legend-color punctuation-legend"></span> Punctuation</span>
                                <span class="legend-hint">(Hover over underlined text to see details)</span>
                            </div>
                        ` : ''}
                        <div class="student-answer-box ${gradingResult && gradingResult.errors && gradingResult.errors.length > 0 ? 'has-errors' : ''}">
                            ${userAnswer ? `<div class="annotated-text" style="white-space: pre-wrap;">${annotatedText}</div>` : '<p class="no-answer-text">No answer provided</p>'}
                        </div>
                        ${userAnswer ? `
                            <div class="answer-stats">
                                <span class="stat-item">📝 ${wordCount} words</span>
                                <span class="stat-item">📊 Score: ${gradingResult ? gradingResult.percentage : 0}%</span>
                                <span class="stat-item">🎯 Grade: ${gradingResult ? gradingResult.grade : 'F'}</span>
                                ${gradingResult && gradingResult.errorSummary ? `
                                    <span class="stat-item errors-stat ${gradingResult.errorSummary.total > 0 ? 'has-errors' : 'no-errors'}">
                                        🔍 ${gradingResult.errorSummary.total} errors
                                    </span>
                                ` : ''}
                            </div>
                        ` : ''}
                    </div>
                    
                    ${errorListHtml}
                    
                    ${gradingResult ? `
                        <div class="waec-coem-breakdown">
                            <h4>📊 WAEC COEM Grading Breakdown (50 marks total):</h4>
                            <div class="coem-scores-grid">
                                <div class="coem-score-item">
                                    <div class="coem-label">C - Content</div>
                                    <div class="coem-score-bar">
                                        <div class="coem-bar-fill" style="width: ${(gradingResult.breakdown.content / 10) * 100}%"></div>
                                    </div>
                                    <div class="coem-value">${gradingResult.breakdown.content}/10</div>
                                </div>
                                
                                <div class="coem-score-item">
                                    <div class="coem-label">O - Organisation</div>
                                    <div class="coem-score-bar">
                                        <div class="coem-bar-fill" style="width: ${(gradingResult.breakdown.organisation / 10) * 100}%"></div>
                                    </div>
                                    <div class="coem-value">${gradingResult.breakdown.organisation}/10</div>
                                </div>
                                
                                <div class="coem-score-item">
                                    <div class="coem-label">E - Expression</div>
                                    <div class="coem-score-bar">
                                        <div class="coem-bar-fill" style="width: ${(gradingResult.breakdown.expression / 20) * 100}%"></div>
                                    </div>
                                    <div class="coem-value">${gradingResult.breakdown.expression}/20</div>
                                </div>
                                
                                <div class="coem-score-item">
                                    <div class="coem-label">M - Mechanical Accuracy</div>
                                    <div class="coem-score-bar">
                                        <div class="coem-bar-fill" style="width: ${(gradingResult.breakdown.mechanical / 10) * 100}%"></div>
                                    </div>
                                    <div class="coem-value">${gradingResult.breakdown.mechanical}/10</div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="feedback-section writing-feedback">
                            <h4>📋 Detailed Feedback:</h4>
                            <div class="feedback-box">
                                <p style="white-space: pre-wrap;">${gradingResult.feedback}</p>
                            </div>
                        </div>
                        
                        <div class="word-count-analysis">
                            <h4>📝 Word Count Analysis:</h4>
                            <div class="word-count-info">
                                <p><strong>Your word count:</strong> ${wordCount} words</p>
                                <p><strong>Required range:</strong> ${question.wordCount.min} - ${question.wordCount.max} words</p>
                                <p><strong>WAEC Recommended:</strong> ${question.wordCount.recommended}+ words</p>
                                ${wordCount < question.wordCount.min ? 
                                    '<p class="warning-text">⚠️ Below minimum word count. This may have affected your Mechanical Accuracy score.</p>' : 
                                    wordCount >= question.wordCount.recommended ? 
                                    '<p class="success-text">✅ Meets WAEC recommended word count!</p>' : 
                                    '<p class="info-text">💡 Within acceptable range, but aim for 450+ words for full marks.</p>'}
                            </div>
                        </div>
                    ` : `
                        <div class="no-answer-notice">
                            <span class="notice-icon">⚠️</span>
                            <span>No response provided for this writing task</span>
                        </div>
                    `}
                </div>
            </div>
        `;
    }

    // Helper method to escape HTML (add this right after renderWritingResultCard)
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    previewAssessment(assessmentId) {
        const assessment = this.availableAssessments.find(a => a.id === assessmentId);
        if (!assessment) {
            alert('Assessment not found.');
            return;
        }

        const previewHtml = `
            <div class="assessment-modal" id="previewModal">
                <div class="modal-content large-modal">
                    <div class="modal-header">
                        <div>
                            <h4>👁️ Preview: ${assessment.title}</h4>
                            <p class="modal-subtitle">${assessment.type ? assessment.type.toUpperCase() : 'ASSESSMENT'} • ${assessment.questions.length} Questions</p>
                        </div>
                        <button type="button" class="close-modal" onclick="studentDashboard.closeModal()">&times;</button>
                    </div>
                    
                    <div class="modal-body">
                        <div class="preview-container">
                            <div class="preview-info-bar">
                                <div class="info-item">
                                    <span class="info-label">Questions:</span>
                                    <span class="info-value">${assessment.questions.length}</span>
                                </div>
                                <div class="info-item">
                                    <span class="info-label">Total Marks:</span>
                                    <span class="info-value">${assessment.totalMarks || 'N/A'}</span>
                                </div>
                                <div class="info-item">
                                    <span class="info-label">Time Limit:</span>
                                    <span class="info-value">${assessment.timeLimit ? assessment.timeLimit + ' min' : 'No limit'}</span>
                                </div>
                            </div>
                            
                            ${assessment.instructions ? `
                                <div class="preview-instructions">
                                    <h5>📋 Instructions:</h5>
                                    <p>${assessment.instructions}</p>
                                </div>
                            ` : ''}
                            
                            <div class="preview-questions">
                                ${assessment.questions.map((question, index) => `
                                    <div class="preview-question-card">
                                        <div class="preview-question-header">
                                            <span class="preview-question-num">Question ${index + 1}</span>
                                            <span class="preview-marks-badge">${question.marks} ${question.marks === 1 ? 'mark' : 'marks'}</span>
                                        </div>
                                        <div class="preview-question-body">
                                            <p class="preview-question-text">${question.text}</p>
                                            ${question.type === 'objective' ? `
                                                <div class="preview-options">
                                                    ${question.options.map(opt => `
                                                        <div class="preview-option">
                                                            <span class="preview-option-label">${opt.label}.</span>
                                                            <span class="preview-option-text">${opt.text}</span>
                                                        </div>
                                                    `).join('')}
                                                </div>
                                            ` : question.type === 'theory' ? `
                                                <div class="preview-theory-indicator">
                                                    <p><em>📝 Theory/Essay Question - Expected Length: ${question.expectedLength || 'medium'}</em></p>
                                                </div>
                                            ` : question.type === 'writing' ? `
                                                <div class="preview-writing-indicator">
                                                    <p><em>✏️ Writing Task: ${this.getWritingTypeInfo(question.writingType).name}</em></p>
                                                    <p><em>📝 Word Count: ${question.wordCount.min} - ${question.wordCount.max} words (Recommended: ${question.wordCount.recommended})</em></p>
                                                    <p><em>📊 WAEC COEM Grading (50 marks)</em></p>
                                                </div>
                                            ` : ''}
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="studentDashboard.closeModal()">Close Preview</button>
                        <button class="btn btn-primary" onclick="studentDashboard.closeModal(); studentDashboard.startAssessment('${assessment.id}')">
                            ▶️ Start This Assessment
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', previewHtml);
    }

    async pauseAssessment() {
        if (confirm('Are you sure you want to pause the assessment? Your progress will be saved and you can resume later.')) {
            if (this.assessmentTimer) {
                clearInterval(this.assessmentTimer);
                this.assessmentTimer = null;
            }
            
            localStorage.setItem(`assessment_progress_${this.currentUser.id}`, JSON.stringify({
                assessmentId: this.currentAssessment.id,
                answers: this.currentAnswers,
                timeRemaining: this.timeRemaining,
                pausedAt: new Date().toISOString()
            }));
            
            alert('✅ Assessment paused successfully! Your progress has been saved. You can resume from the dashboard.');
            await this.returnToDashboard(); // ✅ Add await - but wait, pauseAssessment is NOT async!
        }
    }

    async exitAssessment() {
        if (confirm('⚠️ Are you sure you want to exit? Your progress will be LOST unless you click "Pause & Save Progress" instead.')) {
            if (this.assessmentTimer) {
                clearInterval(this.assessmentTimer);
                this.assessmentTimer = null;
            }
           await this.returnToDashboard();
        }
    }

    retakeAssessment(assessmentId) {
        alert('⚠️ Retakes Not Allowed\n\nThis assessment has already been completed. To maintain assessment integrity, retakes are not permitted.\n\nYou can:\n• Review your detailed results\n• Import other assessments to practice\n• Ask your teacher for additional practice materials');
        return;
    }

async returnToDashboard() { // ✅ Add async
    console.log('🏠 Returning to dashboard...');
    this.currentAssessment = null;
    this.currentAnswers = {};
    
    if (this.assessmentTimer) {
        clearInterval(this.assessmentTimer);
        this.assessmentTimer = null;
    }
    
    this.availableAssessments = this.loadAvailableAssessments();
    this.mySubmissions = await this.loadMySubmissions(); // ✅ Add this line
    await this.refreshDashboard(); // ✅ Add await
    console.log('✅ Returned to dashboard');
}
    closeModal() {
        const modals = document.querySelectorAll('.assessment-modal');
        modals.forEach(modal => modal.remove());
    }

    bindEvents() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
                
                e.target.classList.add('active');
                const section = e.target.dataset.section;
                document.getElementById(`${section}-section`).classList.add('active');
            });
        });

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (this.assessmentTimer) {
                    clearInterval(this.assessmentTimer);
                }
                const event = new CustomEvent('studentLogout');
                document.dispatchEvent(event);
            });
        }

        this.bindFilterEvents();
    }

    bindFilterEvents() {
        const teacherFilter = document.getElementById('teacherFilter');
        const typeFilter = document.getElementById('typeFilter');
        
        if (teacherFilter) {
            teacherFilter.addEventListener('change', () => this.applyFilters());
        }
        
        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.applyFilters());
        }
    }

    applyFilters() {
        const teacherFilter = document.getElementById('teacherFilter').value;
        const typeFilter = document.getElementById('typeFilter').value;
        
        const assessmentCards = document.querySelectorAll('.assessment-card');
        
        assessmentCards.forEach(card => {
            const teacher = card.dataset.teacher;
            const type = card.dataset.type;
            
            const matchesTeacher = !teacherFilter || teacher === teacherFilter;
            const matchesType = !typeFilter || type === typeFilter;
            
            if (matchesTeacher && matchesType) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    bindAssessmentEvents() {
        // Objective question radio buttons
        document.querySelectorAll('input[type="radio"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const questionId = e.target.getAttribute('data-question-id');
                const optionValue = e.target.value;
                
                if (questionId && optionValue) {
                    this.saveAnswer(questionId, optionValue);
                    
                    const questionCard = e.target.closest('.assessment-question-card');
                    questionCard.querySelectorAll('.option-label').forEach(label => {
                        label.classList.remove('selected');
                    });
                    e.target.closest('.option-label').classList.add('selected');
                }
            });
        });
        
        // Theory question textareas - NO SPELL-CHECK
        document.querySelectorAll('.theory-textarea').forEach(textarea => {
            textarea.addEventListener('input', (e) => {
                const questionId = e.target.getAttribute('data-question-id');
                const value = e.target.value;
                
                if (questionId) {
                    this.saveAnswer(questionId, value);
                    
                    const words = value.trim().split(/\s+/).filter(word => word.length > 0);
                    const wordCount = words.length;
                    const wordCountElement = document.getElementById(`wordCount_${questionId}`);
                    if (wordCountElement) {
                        wordCountElement.textContent = `${wordCount} word${wordCount !== 1 ? 's' : ''}`;
                    }
                }
            });
            
            const event = new Event('input');
            textarea.dispatchEvent(event);
        });
        
        // Writing task textareas - NO SPELL-CHECK + Tab key support
        document.querySelectorAll('.writing-textarea').forEach(textarea => {
            // Handle Tab key for indentation
            textarea.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    e.preventDefault();
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const value = textarea.value;
                    
                    textarea.value = value.substring(0, start) + '\t' + value.substring(end);
                    textarea.selectionStart = textarea.selectionEnd = start + 1;
                    
                    const inputEvent = new Event('input', { bubbles: true });
                    textarea.dispatchEvent(inputEvent);
                }
            });
            
            textarea.addEventListener('input', (e) => {
                const questionId = e.target.getAttribute('data-question-id');
                const value = e.target.value;
                
                if (questionId) {
                    this.saveAnswer(questionId, value);
                    
                    const words = value.trim().split(/\s+/).filter(word => word.length > 0);
                    const wordCount = words.length;
                    const wordCountElement = document.getElementById(`wordCount_${questionId}`);
                    const wordCountStatus = document.getElementById(`wordCountStatus_${questionId}`);
                    
                    if (wordCountElement) {
                        wordCountElement.textContent = `${wordCount} word${wordCount !== 1 ? 's' : ''}`;
                    }
                    
                    // Find the question to get word count requirements
                    const question = this.currentAssessment.questions.find(q => q.id === questionId);
                    if (question && wordCountStatus) {
                        const minWords = question.wordCount?.min || 250;
                        const maxWords = question.wordCount?.max || 600;
                        const recommendedWords = question.wordCount?.recommended || 450;
                        
                        if (wordCount === 0) {
                            wordCountStatus.innerHTML = '<span class="status-text">Start writing...</span>';
                            wordCountStatus.className = 'word-count-status';
                        } else if (wordCount < minWords) {
                            wordCountStatus.innerHTML = `<span class="status-text warning">⚠️ Below minimum (${minWords - wordCount} words needed)</span>`;
                            wordCountStatus.className = 'word-count-status warning';
                        } else if (wordCount < recommendedWords) {
                            wordCountStatus.innerHTML = `<span class="status-text info">💡 Aim for ${recommendedWords}+ words for full marks</span>`;
                            wordCountStatus.className = 'word-count-status info';
                        } else if (wordCount <= maxWords) {
                            wordCountStatus.innerHTML = '<span class="status-text success">✅ Excellent word count!</span>';
                            wordCountStatus.className = 'word-count-status success';
                        } else {
                            wordCountStatus.innerHTML = `<span class="status-text warning">⚠️ Over maximum (${wordCount - maxWords} words too many)</span>`;
                            wordCountStatus.className = 'word-count-status warning';
                        }
                    }
                }
            });
            
            const event = new Event('input');
            textarea.dispatchEvent(event);
        });
    }

    viewReportCard() {
        this.reportCardGenerator.showReportCard();
    }

    exportReportCard() {
        this.reportCardGenerator.exportReportCard();
    }

    printReportCard() {
        this.reportCardGenerator.printReportCard();
    }
}

// Make StudentDashboard available globally
window.StudentDashboard = StudentDashboard;