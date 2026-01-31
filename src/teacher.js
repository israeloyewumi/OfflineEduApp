// teacher.js - Enhanced with Writing Tasks (Letters & Essays)
// Supports: Objective, Theory, AND Writing Tasks (Formal/Informal Letters + 3 Essay Types)

class TeacherDashboard {
    constructor(authManager) {
        this.authManager = authManager;
        this.currentUser = authManager.getCurrentUser();
        this.assessments = this.loadAssessments();
        this.currentQuestions = [];
        this.questionCounter = 1;
        
        // Initialize WritingTaskManager
        this.writingTaskManager = new window.WritingTaskManager();
    }

    loadAssessments() {
        try {
            const saved = localStorage.getItem(`assessments_${this.currentUser.id}`);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            return [];
        }
    }

    saveAssessments() {
        localStorage.setItem(`assessments_${this.currentUser.id}`, JSON.stringify(this.assessments));
    }

    // ========== OBJECTIVE QUESTIONS MODAL ==========
    showObjectiveQuestionModal() {
        const modalHtml = `
            <div class="question-modal" id="objectiveModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h4>Add Objective Questions</h4>
                        <button type="button" class="close-modal" data-modal-close>&times;</button>
                    </div>
                    
                    <div class="modal-tabs">
                        <button class="tab-btn active" data-tab="manual-obj">Manual Entry</button>
                        <button class="tab-btn" data-tab="paste-obj">Copy & Paste</button>
                    </div>
                    
                    <div class="modal-body">
                        <div id="manual-obj-tab" class="tab-content active">
                            <div class="manual-question-form">
                                <div class="form-group">
                                    <label>Question Text *</label>
                                    <textarea id="manualObjText" class="form-control" rows="3" placeholder="Enter your question here..."></textarea>
                                </div>
                                
                                <div class="form-group">
                                    <label>Marks</label>
                                    <input type="number" id="manualObjMarks" class="form-control" value="1" min="1">
                                </div>
                                
                                <div class="options-section">
                                    <label>Answer Options *</label>
                                    <div class="manual-options-container">
                                        <div class="option-item">
                                            <input type="radio" name="manualCorrect" value="A" id="radioA">
                                            <span class="option-label">A.</span>
                                            <input type="text" class="form-control option-text" id="optionA" placeholder="Option A">
                                        </div>
                                        <div class="option-item">
                                            <input type="radio" name="manualCorrect" value="B" id="radioB">
                                            <span class="option-label">B.</span>
                                            <input type="text" class="form-control option-text" id="optionB" placeholder="Option B">
                                        </div>
                                        <div class="option-item">
                                            <input type="radio" name="manualCorrect" value="C" id="radioC">
                                            <span class="option-label">C.</span>
                                            <input type="text" class="form-control option-text" id="optionC" placeholder="Option C">
                                        </div>
                                        <div class="option-item">
                                            <input type="radio" name="manualCorrect" value="D" id="radioD">
                                            <span class="option-label">D.</span>
                                            <input type="text" class="form-control option-text" id="optionD" placeholder="Option D">
                                        </div>
                                    </div>
                                    <div id="correctAnswerStatus" class="mt-2">
                                        <small class="text-warning">Please select the correct answer</small>
                                    </div>
                                </div>
                                
                                <button type="button" class="btn btn-primary" id="addManualObjectiveBtn">
                                    Add This Question
                                </button>
                            </div>
                        </div>
                        
                        <div id="paste-obj-tab" class="tab-content">
                            <div class="form-group">
                                <label>Paste Your Questions Here</label>
                                <textarea id="pasteObjText" class="form-control" rows="12" placeholder="Paste your questions..."></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label>Default Marks per Question</label>
                                <input type="number" id="defaultObjMarks" class="form-control" value="1" min="1">
                            </div>
                            
                            <button type="button" class="btn btn-success" id="parseObjectiveBtn">
                                Parse & Add Questions
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        requestAnimationFrame(() => this.bindModalEvents('objective'));
    }

    // ========== THEORY QUESTIONS MODAL ==========
    showTheoryQuestionModal() {
        const modalHtml = `
            <div class="question-modal" id="theoryModal">
                <div class="modal-content large-modal">
                    <div class="modal-header">
                        <h4>Add Theory Questions</h4>
                        <button type="button" class="close-modal" data-modal-close>&times;</button>
                    </div>
                    
                    <div class="modal-tabs">
                        <button class="tab-btn active" data-tab="manual-theory">Manual Entry</button>
                        <button class="tab-btn" data-tab="paste-theory">Copy & Paste</button>
                    </div>
                    
                    <div class="modal-body">
                        <div id="manual-theory-tab" class="tab-content active">
                            <div class="manual-question-form">
                                <div class="form-group">
                                    <label>Question Text *</label>
                                    <textarea id="manualTheoryText" class="form-control" rows="4"></textarea>
                                </div>
                                
                                <div class="form-row">
                                    <div class="form-group">
                                        <label>Marks</label>
                                        <input type="number" id="manualTheoryMarks" class="form-control" value="5" min="1">
                                    </div>
                                    
                                    <div class="form-group">
                                        <label>Expected Length</label>
                                        <select id="manualExpectedLength" class="form-control">
                                            <option value="short">Short</option>
                                            <option value="medium" selected>Medium</option>
                                            <option value="long">Long</option>
                                        </select>
                                    </div>
                                </div>
                                
                                <div class="marking-scheme-section">
                                    <h5>Marking Scheme *</h5>
                                    <div class="info-box" style="background: #e3f2fd; padding: 10px; border-radius: 4px; margin-bottom: 15px;">
                                        <small style="color: #1976d2;">
                                            💡 <strong>Tip:</strong> Use CAPITAL LETTERS for important keywords in your answers. 
                                            The system will automatically detect them for grading.
                                        </small>
                                    </div>
                                    
                                    <div class="form-group">
                                        <label>Primary Answer *</label>
                                        <textarea id="manualPrimaryAnswer" class="form-control" rows="3" 
                                                  placeholder="e.g., PHOTOSYNTHESIS is the process by which plants convert LIGHT ENERGY into CHEMICAL ENERGY..."></textarea>
                                    </div>
                                    
                                    <div class="form-group">
                                        <label>Alternative Answer 1 (Optional)</label>
                                        <textarea id="manualAlternative1" class="form-control" rows="3"
                                                  placeholder="Another acceptable way to phrase the answer..."></textarea>
                                    </div>
                                    
                                    <div class="form-group">
                                        <label>Alternative Answer 2 (Optional)</label>
                                        <textarea id="manualAlternative2" class="form-control" rows="3"
                                                  placeholder="Another acceptable way to phrase the answer..."></textarea>
                                    </div>
                                    
                                    <div id="detectedKeywordsPreview" class="detected-keywords-box" style="display: none;">
                                        <h6>✨ Auto-Detected Keywords:</h6>
                                        <div id="keywordsList" class="keywords-list"></div>
                                    </div>
                                    
                                    <div class="grading-weights">
                                        <div class="form-row">
                                            <div class="form-group">
                                                <label>Full Marks Threshold (%)</label>
                                                <input type="number" id="fullMarksThreshold" class="form-control" value="80" min="50" max="100">
                                            </div>
                                            <div class="form-group">
                                                <label>Keyword Weight (%)</label>
                                                <input type="number" id="keywordWeight" class="form-control" value="30" min="0" max="50">
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <button type="button" class="btn btn-primary" id="addManualTheoryBtn">
                                    Add This Question
                                </button>
                            </div>
                        </div>
                        
                        <div id="paste-theory-tab" class="tab-content">
                            <div class="form-group">
                                <label>Paste Your Questions Here</label>
                                <textarea id="pasteTheoryText" class="form-control" rows="10"></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label>Default Marks per Question</label>
                                <input type="number" id="defaultTheoryMarks" class="form-control" value="5" min="1">
                            </div>
                            
                            <button type="button" class="btn btn-success" id="parseTheoryBtn">
                                Parse & Add Questions
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        requestAnimationFrame(() => this.bindModalEvents('theory'));
    }

    // ========== NEW: SHOW WRITING TASK MODAL ==========
    showWritingTaskModal() {
        console.log('🎯 Opening writing task modal...');
        if (this.writingTaskManager && this.writingTaskManager.showWritingTaskModal) {
            this.writingTaskManager.showWritingTaskModal();
        } else {
            console.error('❌ Writing Task Manager not initialized');
            alert('Writing Task Manager not initialized. Please ensure writing-tasks.js is loaded.');
        }
    }


    // ========== EVENT BINDING METHODS ==========

    bindModalEvents(modalType) {
        console.log('🔧 Binding modal events for:', modalType);
        
        // Close button
        const closeBtn = document.querySelector('[data-modal-close]');
        if (closeBtn) {
            closeBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.closeModal();
            };
        }

        // Tab buttons
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(btn => {
            btn.onclick = (e) => {
                e.preventDefault();
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            };
        });

        if (modalType === 'objective') {
            const optionsContainer = document.querySelector('.manual-options-container');
            if (optionsContainer) {
                optionsContainer.addEventListener('change', () => {
                    this.updateCorrectAnswerStatus();
                });
            }

            const addBtn = document.getElementById('addManualObjectiveBtn');
            if (addBtn) {
                addBtn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.addManualObjectiveQuestion();
                };
            }

            const parseBtn = document.getElementById('parseObjectiveBtn');
            if (parseBtn) {
                parseBtn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.parseAndAddObjectiveQuestions();
                };
            }
        } else if (modalType === 'theory') {
            // AUTO-DETECT KEYWORDS AS USER TYPES
            const primaryAnswer = document.getElementById('manualPrimaryAnswer');
            const alternative1 = document.getElementById('manualAlternative1');
            const alternative2 = document.getElementById('manualAlternative2');
            
            const updateKeywordPreview = () => {
                this.updateKeywordPreview();
            };
            
            if (primaryAnswer) primaryAnswer.addEventListener('input', updateKeywordPreview);
            if (alternative1) alternative1.addEventListener('input', updateKeywordPreview);
            if (alternative2) alternative2.addEventListener('input', updateKeywordPreview);

            const addBtn = document.getElementById('addManualTheoryBtn');
            if (addBtn) {
                addBtn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.addManualTheoryQuestion();
                };
            }

            const parseBtn = document.getElementById('parseTheoryBtn');
            if (parseBtn) {
                parseBtn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.parseAndAddTheoryQuestions();
                };
            }
        }

        const modal = document.querySelector('.question-modal');
        if (modal) {
            modal.onclick = (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            };
        }
    }

    // ========== KEYWORD PREVIEW UPDATE ==========
    updateKeywordPreview() {
        const primaryAnswer = document.getElementById('manualPrimaryAnswer').value.trim();
        const alternative1 = document.getElementById('manualAlternative1').value.trim();
        const alternative2 = document.getElementById('manualAlternative2').value.trim();
        
        const allAnswers = [primaryAnswer, alternative1, alternative2].filter(a => a);
        
        if (allAnswers.length === 0) {
            document.getElementById('detectedKeywordsPreview').style.display = 'none';
            return;
        }
        
        const keywords = window.Utils.extractKeywordsFromAnswers(allAnswers);
        
        if (keywords.length > 0) {
            const previewBox = document.getElementById('detectedKeywordsPreview');
            const keywordsList = document.getElementById('keywordsList');
            
            keywordsList.innerHTML = keywords.map(kw => 
                `<span class="keyword-badge">${kw}</span>`
            ).join('');
            
            previewBox.style.display = 'block';
        } else {
            document.getElementById('detectedKeywordsPreview').style.display = 'none';
        }
    }

    // ========== QUESTION ADDING METHODS ==========

    addManualObjectiveQuestion() {
        const questionText = document.getElementById('manualObjText').value.trim();
        const marks = parseInt(document.getElementById('manualObjMarks').value) || 1;
        
        if (!questionText) {
            alert('Please enter the question text');
            return;
        }
        
        const options = [];
        let correctAnswer = null;
        
        ['A', 'B', 'C', 'D'].forEach(letter => {
            const optionInput = document.getElementById(`option${letter}`);
            const radio = document.getElementById(`radio${letter}`);
            
            if (optionInput && optionInput.value.trim()) {
                options.push({
                    label: letter,
                    text: optionInput.value.trim()
                });
                
                if (radio && radio.checked) {
                    correctAnswer = letter;
                }
            }
        });
        
        if (options.length < 2) {
            alert('Please provide at least 2 options');
            return;
        }
        
        if (!correctAnswer) {
            alert('Please select the correct answer');
            return;
        }
        
        const question = {
            id: window.Utils.generateId(),
            number: this.questionCounter++,
            type: 'objective',
            text: questionText,
            options: options,
            correctAnswer: correctAnswer,
            marks: marks
        };
        
        this.displayQuestionInList(question);
        this.resetObjectiveForm();
        alert('Question added successfully!');
    }

    addManualTheoryQuestion() {
        const questionText = document.getElementById('manualTheoryText').value.trim();
        const marks = parseInt(document.getElementById('manualTheoryMarks').value) || 5;
        const expectedLength = document.getElementById('manualExpectedLength').value;
        const primaryAnswer = document.getElementById('manualPrimaryAnswer').value.trim();
        const alternative1 = document.getElementById('manualAlternative1').value.trim();
        const alternative2 = document.getElementById('manualAlternative2').value.trim();
        const fullMarksThreshold = parseInt(document.getElementById('fullMarksThreshold').value) || 80;
        const keywordWeight = parseInt(document.getElementById('keywordWeight').value) || 30;
        
        if (!questionText) {
            alert('Please enter the question text');
            return;
        }
        
        if (!primaryAnswer) {
            alert('Please provide the primary answer');
            return;
        }
        
        // AUTO-EXTRACT KEYWORDS from all provided answers
        const acceptableAnswers = [primaryAnswer];
        if (alternative1) acceptableAnswers.push(alternative1);
        if (alternative2) acceptableAnswers.push(alternative2);
        
        const keywords = window.Utils.extractKeywordsFromAnswers(acceptableAnswers);
        
        const question = {
            id: window.Utils.generateId(),
            number: this.questionCounter++,
            type: 'theory',
            text: questionText,
            marks: marks,
            expectedLength: expectedLength,
            markingScheme: {
                acceptableAnswers: acceptableAnswers,
                keywords: keywords,
                fullMarksThreshold: fullMarksThreshold,
                keywordWeight: keywordWeight
            }
        };
        
        this.displayQuestionInList(question);
        this.resetTheoryForm();
        alert('Question added successfully!');
    }

    parseAndAddObjectiveQuestions() {
        const pasteText = document.getElementById('pasteObjText').value.trim();
        const defaultMarks = parseInt(document.getElementById('defaultObjMarks').value) || 1;
        
        if (!pasteText) {
            alert('Please paste some questions first');
            return;
        }
        
        try {
            const parsedQuestions = window.Utils.parseObjectiveQuestions(pasteText);
            
            if (parsedQuestions.length === 0) {
                alert('No valid questions found');
                return;
            }
            
            parsedQuestions.forEach(question => {
                if (!question.marks || question.marks === 1) {
                    question.marks = defaultMarks;
                }
                question.number = this.questionCounter++;
                this.displayQuestionInList(question);
            });
            
            alert(`Successfully added ${parsedQuestions.length} questions!`);
            document.getElementById('pasteObjText').value = '';
            
        } catch (error) {
            alert('Error parsing questions');
            console.error('Parse error:', error);
        }
    }

    parseAndAddTheoryQuestions() {
        const pasteText = document.getElementById('pasteTheoryText').value.trim();
        const defaultMarks = parseInt(document.getElementById('defaultTheoryMarks').value) || 5;
        
        if (!pasteText) {
            alert('Please paste some questions first');
            return;
        }
        
        try {
            const parsedQuestions = window.Utils.parseTheoryQuestions(pasteText);
            
            if (parsedQuestions.length === 0) {
                alert('No valid questions found');
                return;
            }
            
            parsedQuestions.forEach(question => {
                if (!question.marks || question.marks === 5) {
                    question.marks = defaultMarks;
                }
                question.number = this.questionCounter++;
                this.displayQuestionInList(question);
            });
            
            alert(`Successfully added ${parsedQuestions.length} questions!`);
            document.getElementById('pasteTheoryText').value = '';
            
        } catch (error) {
            alert('Error parsing questions');
            console.error('Parse error:', error);
        }
    }

    // ========== HELPER METHODS ==========

    updateCorrectAnswerStatus() {
        const selectedRadio = document.querySelector('input[name="manualCorrect"]:checked');
        const statusDiv = document.getElementById('correctAnswerStatus');
        
        if (selectedRadio && statusDiv) {
            statusDiv.innerHTML = `<small class="text-success">✓ Option ${selectedRadio.value} selected</small>`;
        } else if (statusDiv) {
            statusDiv.innerHTML = `<small class="text-warning">Please select the correct answer</small>`;
        }
    }

    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        const targetTab = document.querySelector(`[data-tab="${tabName}"]`);
        const targetContent = document.getElementById(tabName + '-tab');
        
        if (targetTab) targetTab.classList.add('active');
        if (targetContent) targetContent.classList.add('active');
    }

    closeModal() {
        console.log('❌ Closing modal...');
        const modals = document.querySelectorAll('.question-modal, .writing-task-modal');
        modals.forEach(modal => modal.remove());
    }

    resetObjectiveForm() {
        document.getElementById('manualObjText').value = '';
        document.getElementById('manualObjMarks').value = '1';
        
        ['A', 'B', 'C', 'D'].forEach(letter => {
            const optionInput = document.getElementById(`option${letter}`);
            const radio = document.getElementById(`radio${letter}`);
            if (optionInput) optionInput.value = '';
            if (radio) radio.checked = false;
        });
        
        this.updateCorrectAnswerStatus();
    }

    resetTheoryForm() {
        document.getElementById('manualTheoryText').value = '';
        document.getElementById('manualTheoryMarks').value = '5';
        document.getElementById('manualExpectedLength').selectedIndex = 1;
        document.getElementById('manualPrimaryAnswer').value = '';
        document.getElementById('manualAlternative1').value = '';
        document.getElementById('manualAlternative2').value = '';
        document.getElementById('fullMarksThreshold').value = '80';
        document.getElementById('keywordWeight').value = '30';
        document.getElementById('detectedKeywordsPreview').style.display = 'none';
    }

    displayQuestionInList(question) {
        let questionHtml;
        
        if (question.type === 'objective') {
            questionHtml = `
                <div class="question-item" data-question-id="${question.id}" data-question-type="objective">
                    <div class="question-header">
                        <h5>Question ${question.number} (Multiple Choice) - ${question.marks} marks</h5>
                        <button type="button" class="btn btn-sm btn-danger" onclick="teacherDashboard.removeQuestion('${question.id}')">
                            Delete
                        </button>
                    </div>
                    
                    <div class="question-preview">
                        <p><strong>Q:</strong> ${question.text}</p>
                        <div class="options-preview">
                            ${question.options.map(option => `
                                <p class="${option.label === question.correctAnswer ? 'correct-option' : ''}" data-option-label="${option.label}">
                                    ${option.label}. ${option.text} ${option.label === question.correctAnswer ? '✓' : ''}
                                </p>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
        } else if (question.type === 'theory') {
            const hasMarkingScheme = question.markingScheme && question.markingScheme.acceptableAnswers && question.markingScheme.acceptableAnswers.length > 0;
            const markingSchemeJson = question.markingScheme ? JSON.stringify(question.markingScheme).replace(/"/g, '&quot;') : '';
            
            questionHtml = `
                <div class="question-item" data-question-id="${question.id}" data-question-type="theory" data-marking-scheme="${markingSchemeJson}">
                    <div class="question-header">
                        <h5>Question ${question.number} (Theory) - ${question.marks} marks</h5>
                        <div>
                            ${hasMarkingScheme ? '<span class="marking-scheme-badge">✓ Has Marking Scheme</span>' : '<span class="no-marking-scheme-badge">⚠ No Marking Scheme</span>'}
                            <button type="button" class="btn btn-sm btn-danger" onclick="teacherDashboard.removeQuestion('${question.id}')">
                                Delete
                            </button>
                        </div>
                    </div>
                    
                    <div class="question-preview">
                        <p><strong>Q:</strong> ${question.text}</p>
                        <p><small><strong>Expected Length:</strong> ${question.expectedLength}</small></p>
                        ${hasMarkingScheme ? `
                            <div class="marking-scheme-preview">
                                <p><small><strong>Marking Scheme:</strong></small></p>
                                <ul>
                                    <li><small>${question.markingScheme.acceptableAnswers.length} acceptable answer(s)</small></li>
                                    ${question.markingScheme.keywords.length > 0 ? `<li><small><strong>Auto-detected Keywords (${question.markingScheme.keywords.length}):</strong> ${question.markingScheme.keywords.join(', ')}</small></li>` : '<li><small class="text-warning">⚠ No keywords detected - add CAPITALIZED words to answers</small></li>'}
                                </ul>
                            </div>
                        ` : '<p class="warning-text"><small>⚠ Needs marking scheme for auto-grading</small></p>'}
                    </div>
                </div>
            `;
        }
        
        document.getElementById('questionsContainer').insertAdjacentHTML('beforeend', questionHtml);
        this.updateQuestionsSummary();
    }

    // ========== NEW: DISPLAY WRITING TASK IN LIST ==========
    displayWritingTaskInList(writingTask) {
        console.log('📝 Adding writing task to list:', writingTask);
        
        const questionNumber = document.querySelectorAll('.question-item').length + 1;
        writingTask.number = questionNumber;
        
        // Generate HTML using the static method from WritingTaskManager
        const writingTaskHtml = window.WritingTaskManager.generateWritingTaskHTML(writingTask, questionNumber);
        
        console.log('🎨 Generated HTML length:', writingTaskHtml.length);
        
        // Add to questions container
        const container = document.getElementById('questionsContainer');
        if (container) {
            container.insertAdjacentHTML('beforeend', writingTaskHtml);
            console.log('✅ Writing task added to DOM');
            
            // Update question counter
            this.questionCounter++;
            
            // Update summary
            this.updateQuestionsSummary();
            console.log('✅ Summary updated');
        } else {
            console.error('❌ Questions container not found!');
        }
    }

    removeQuestion(questionId) {
        const questionElement = document.querySelector(`[data-question-id="${questionId}"]`);
        if (questionElement && confirm('Delete this question?')) {
            questionElement.remove();
            this.updateQuestionsSummary();
        }
    }

    updateQuestionsSummary() {
        const questions = this.collectQuestions();
        const objectiveCount = questions.filter(q => q.type === 'objective').length;
        const theoryCount = questions.filter(q => q.type === 'theory').length;
        const writingCount = questions.filter(q => q.type === 'writing').length;
        const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
        
        const summaryElement = document.getElementById('questionsSummary');
        if (summaryElement) {
            if (questions.length > 0) {
                summaryElement.style.display = 'block';
                const totalQuestionsEl = document.getElementById('totalQuestions');
                const objectiveCountEl = document.getElementById('objectiveCount');
                const theoryCountEl = document.getElementById('theoryCount');
                const writingCountEl = document.getElementById('writingCount');
                const calculatedMarksEl = document.getElementById('calculatedMarks');
                
                if (totalQuestionsEl) totalQuestionsEl.textContent = questions.length;
                if (objectiveCountEl) objectiveCountEl.textContent = objectiveCount;
                if (theoryCountEl) theoryCountEl.textContent = theoryCount;
                if (writingCountEl) writingCountEl.textContent = writingCount;
                if (calculatedMarksEl) calculatedMarksEl.textContent = totalMarks;
            } else {
                summaryElement.style.display = 'none';
            }
        }
    }

    collectQuestions() {
        const questions = [];
        const questionElements = document.querySelectorAll('.question-item');
        
        questionElements.forEach((element, index) => {
            const questionId = element.dataset.questionId;
            const questionType = element.dataset.questionType;
            
            const questionPreview = element.querySelector('.question-preview');
            
            // Handle different question types - FIXED FOR WRITING TASKS
            let questionText = '';
            if (questionType === 'writing') {
                // For writing tasks, text is in .writing-prompt p
                const promptElement = questionPreview.querySelector('.writing-prompt p');
                questionText = promptElement ? promptElement.textContent.trim() : '';
            } else {
                // For objective/theory, text is after <strong>Q:</strong>
                const strongElement = questionPreview.querySelector('p strong');
                questionText = strongElement && strongElement.nextSibling 
                    ? strongElement.nextSibling.textContent.trim() 
                    : '';
            }
            
            const headerText = element.querySelector('.question-header h5').textContent;
            const marksMatch = headerText.match(/(\d+) marks/);
            const marks = marksMatch ? parseInt(marksMatch[1]) : 1;
            
            const question = {
                id: questionId,
                number: index + 1,
                type: questionType,
                text: questionText,
                marks: marks
            };
            
            if (questionType === 'objective') {
                const optionElements = questionPreview.querySelectorAll('.options-preview p');
                const options = [];
                let correctAnswer = null;
                
                optionElements.forEach(optionEl => {
                    const label = optionEl.dataset.optionLabel;
                    const text = optionEl.textContent.trim();
                    const optionText = text.replace(/^[A-D]\.\s*/, '').replace(/\s*✓\s*$/, '').trim();
                    
                    options.push({
                        label: label,
                        text: optionText
                    });
                    
                    if (text.includes('✓')) {
                        correctAnswer = label;
                    }
                });
                
                question.options = options;
                question.correctAnswer = correctAnswer;
            } else if (questionType === 'theory') {
                const lengthElements = questionPreview.querySelectorAll('small');
                if (lengthElements.length > 0) {
                    const lengthText = lengthElements[0].textContent;
                    const lengthMatch = lengthText.match(/Expected Length:\s*(\w+)/);
                    if (lengthMatch) {
                        question.expectedLength = lengthMatch[1];
                    }
                }
                
                const markingSchemeData = element.dataset.markingScheme;
                if (markingSchemeData) {
                    try {
                        question.markingScheme = JSON.parse(markingSchemeData);
                    } catch (e) {
                        question.markingScheme = {
                            acceptableAnswers: [],
                            keywords: [],
                            fullMarksThreshold: 80,
                            keywordWeight: 30
                        };
                    }
                }
            } else if (questionType === 'writing') {
                // Collect writing task data
                const writingType = element.dataset.writingType;
                question.writingType = writingType;
                
                // Extract word count requirements
                const requirementsText = element.querySelector('.writing-requirements');
                if (requirementsText) {
                    const wordCountText = requirementsText.textContent;
                    const minMatch = wordCountText.match(/(\d+)\s*-\s*(\d+)\s*words/);
                    const recMatch = wordCountText.match(/Recommended:\s*(\d+)/);
                    
                    if (minMatch) {
                        question.wordCount = {
                            min: parseInt(minMatch[1]),
                            max: parseInt(minMatch[2]),
                            recommended: recMatch ? parseInt(recMatch[1]) : parseInt(minMatch[2])
                        };
                    }
                }
                
                // Extract time limit
                const timeText = element.textContent;
                const timeMatch = timeText.match(/Time:\s*(\d+)\s*minutes/);
                if (timeMatch) {
                    question.timeLimit = parseInt(timeMatch[1]);
                }
                
                // Extract additional instructions if present
                const additionalInstructions = element.querySelector('.additional-instructions');
                if (additionalInstructions) {
                    question.additionalInstructions = additionalInstructions.querySelector('p').textContent;
                }
                
                // Extract sample answer indicator
                const sampleIndicator = element.querySelector('.sample-answer-indicator');
                if (sampleIndicator) {
                    question.hasSampleAnswer = true;
                }
            }
            
            questions.push(question);
        });
        
        return questions;
    }

    // ========== ASSESSMENT MANAGEMENT ==========

    saveAssessment() {
        const title = document.getElementById('assessmentTitle').value.trim();
        const type = document.getElementById('assessmentType').value;
        const timeLimit = document.getElementById('timeLimit').value;
        const totalMarks = document.getElementById('totalMarks').value;
        const instructions = document.getElementById('instructions').value.trim();
        
        if (!title) {
            alert('Please enter an assessment title');
            return;
        }
        
        if (!type) {
            alert('Please select an assessment type');
            return;
        }
        
        const questions = this.collectQuestions();
        
        if (questions.length === 0) {
            alert('Please add at least one question');
            return;
        }
        
        const calculatedMarks = totalMarks || questions.reduce((sum, q) => sum + parseInt(q.marks), 0);
        
        const assessment = {
            id: window.Utils.generateId(),
            title: title,
            type: type,
            timeLimit: timeLimit ? parseInt(timeLimit) : null,
            totalMarks: calculatedMarks,
            instructions: instructions,
            questions: questions,
            createdBy: this.currentUser.id,
            teacherName: this.currentUser.name,
            createdDate: new Date().toISOString(),
            status: 'draft'
        };
        
        this.assessments.push(assessment);
        this.saveAssessments();
        
        alert('Assessment saved successfully!');
        this.resetAssessmentForm();
        document.querySelector('[data-section="manage"]').click();
    }

    resetAssessmentForm() {
        document.getElementById('assessmentForm').reset();
        document.getElementById('questionsContainer').innerHTML = '';
        this.questionCounter = 1;
        this.updateQuestionsSummary();
    }

    exportAssessment(assessmentId) {
        const assessment = this.assessments.find(a => a.id === assessmentId);
        if (assessment) {
            window.Utils.exportToJSON(assessment, `${assessment.title}_${assessment.type}`);
        }
    }

    deleteAssessment(assessmentId) {
        if (confirm('Delete this assessment?')) {
            this.assessments = this.assessments.filter(a => a.id !== assessmentId);
            this.saveAssessments();
            document.getElementById('manage-section').innerHTML = this.renderManageAssessments();
        }
    }

    activateAssessment(assessmentId) {
        if (confirm('Activate this assessment for students?')) {
            const assessment = this.assessments.find(a => a.id === assessmentId);
            if (assessment) {
                assessment.status = 'active';
                assessment.activatedDate = new Date().toISOString();
                this.saveAssessments();
                
                document.getElementById('manage-section').innerHTML = this.renderManageAssessments();
                alert('Assessment activated!');
            }
        }
    }

    clearAllQuestions() {
        if (confirm('Remove all questions?')) {
            document.getElementById('questionsContainer').innerHTML = '';
            this.questionCounter = 1;
            this.updateQuestionsSummary();
        }
    }

    previewAssessment() {
        const title = document.getElementById('assessmentTitle').value.trim();
        const questions = this.collectQuestions();
        
        if (!title) {
            alert('Please enter an assessment title');
            return;
        }
        
        if (questions.length === 0) {
            alert('Please add questions');
            return;
        }
        
        alert('Preview functionality - coming soon!');
    }

    editAssessment(assessmentId) {
        alert('Edit functionality - coming soon!');
    }

    // ========== RENDER METHODS ==========

    render() {
        return `
            <div class="dashboard-container">
                <div class="dashboard-header">
                    <div>
                        <h1>Welcome, ${this.currentUser.name}</h1>
                        <p>Teacher Dashboard</p>
                    </div>
                    <button id="logoutBtn" class="btn btn-outline-light">Logout</button>
                </div>
                
                <div class="dashboard-nav">
                    <button class="nav-btn active" data-section="overview">Overview</button>
                    <button class="nav-btn" data-section="create">Create Assessment</button>
                    <button class="nav-btn" data-section="manage">Manage</button>
                    <button class="nav-btn" data-section="results">Results</button>
                </div>

                <div class="dashboard-content">
                    <div id="overview-section" class="content-section active">
                        ${this.renderOverview()}
                    </div>
                    
                    <div id="create-section" class="content-section">
                        ${this.renderCreateAssessment()}
                    </div>
                    
                    <div id="manage-section" class="content-section">
                        ${this.renderManageAssessments()}
                    </div>
                    
                    <div id="results-section" class="content-section">
                        ${this.renderResults()}
                    </div>
                </div>
            </div>
        `;
    }

    renderOverview() {
        const totalAssessments = this.assessments.length;
        const activeAssessments = this.assessments.filter(a => a.status === 'active').length;
        
        return `
            <div class="overview-cards">
                <div class="stat-card">
                    <div class="stat-icon">📚</div>
                    <div class="stat-info">
                        <h3>${totalAssessments}</h3>
                        <p>Total Assessments</p>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">✅</div>
                    <div class="stat-info">
                        <h3>${activeAssessments}</h3>
                        <p>Active Assessments</p>
                    </div>
                </div>
            </div>

            <div class="recent-activity">
                <h3>Recent Assessments</h3>
                <div class="assessment-list">
                    ${this.assessments.slice(0, 3).map(assessment => `
                        <div class="assessment-item">
                            <div class="assessment-info">
                                <h4>${assessment.title}</h4>
                                <p>${assessment.type.toUpperCase()} • ${assessment.questions.length} questions</p>
                            </div>
                            <span class="assessment-status ${assessment.status}">${assessment.status}</span>
                        </div>
                    `).join('') || '<p>No assessments yet</p>'}
                </div>
            </div>
        `;
    }

    renderCreateAssessment() {
        return `
            <div class="create-assessment-form">
                <h3>Create New Assessment</h3>
                
                <form id="assessmentForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="assessmentTitle">Assessment Title *</label>
                            <input type="text" id="assessmentTitle" class="form-control" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="assessmentType">Type *</label>
                            <select id="assessmentType" class="form-control" required>
                                <option value="">Select Type</option>
                                <option value="classwork">Classwork</option>
                                <option value="test">Test</option>
                                <option value="exam">Exam</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="timeLimit">Time Limit (minutes)</label>
                            <input type="number" id="timeLimit" class="form-control" min="1">
                        </div>
                        
                        <div class="form-group">
                            <label for="totalMarks">Total Marks</label>
                            <input type="number" id="totalMarks" class="form-control" min="1">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="instructions">Instructions</label>
                        <textarea id="instructions" class="form-control" rows="3"></textarea>
                    </div>
                </form>

                <div class="questions-section">
                    <h4>Questions</h4>
                    <div class="question-type-selector">
                        <button type="button" class="btn btn-outline-primary" id="addObjectiveBtn">
                            📘 Add Objective Questions
                        </button>
                        <button type="button" class="btn btn-outline-secondary" id="addTheoryBtn">
                            📄 Add Theory Questions
                        </button>
                        <button type="button" class="btn btn-outline-success" id="addWritingTaskBtn">
                            ✍️ Add Writing Task (Letter/Essay)
                        </button>
                    </div>
                    
                    <div id="questionsContainer"></div>
                    
                    <div class="questions-summary" id="questionsSummary" style="display: none;">
                        <div class="summary-card">
                            <h5>Summary</h5>
                            <p><strong>Total:</strong> <span id="totalQuestions">0</span></p>
                            <p><strong>Objective:</strong> <span id="objectiveCount">0</span></p>
                            <p><strong>Theory:</strong> <span id="theoryCount">0</span></p>
                            <p><strong>Writing:</strong> <span id="writingCount">0</span></p>
                            <p><strong>Marks:</strong> <span id="calculatedMarks">0</span></p>
                        </div>
                    </div>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-success" id="saveAssessmentBtn">
                        💾 Save Assessment
                    </button>
                    <button type="button" class="btn btn-secondary" id="previewAssessmentBtn">
                        👁 Preview
                    </button>
                    <button type="button" class="btn btn-warning" id="clearAllBtn">
                        🗑 Clear All
                    </button>
                </div>
            </div>
        `;
    }

    renderManageAssessments() {
        return `
            <div class="manage-assessments">
                <h3>Manage Assessments</h3>
                
                <div class="assessments-grid">
                    ${this.assessments.map(assessment => `
                        <div class="assessment-card">
                            <div class="assessment-header">
                                <h4>${assessment.title}</h4>
                                <span class="assessment-type">${assessment.type.toUpperCase()}</span>
                            </div>
                            
                            <div class="assessment-details">
                                <p><strong>Questions:</strong> ${assessment.questions.length}</p>
                                <p><strong>Marks:</strong> ${assessment.totalMarks}</p>
                                <p><strong>Status:</strong> <span class="status ${assessment.status}">${assessment.status}</span></p>
                            </div>
                            
                            <div class="assessment-actions">
                                <button class="btn btn-sm btn-info" onclick="teacherDashboard.exportAssessment('${assessment.id}')">
                                    📤 Export
                                </button>
                                <button class="btn btn-sm btn-success" onclick="teacherDashboard.activateAssessment('${assessment.id}')">
                                    ✅ Activate
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="teacherDashboard.deleteAssessment('${assessment.id}')">
                                    🗑 Delete
                                </button>
                            </div>
                        </div>
                    `).join('') || '<p>No assessments yet</p>'}
                </div>
            </div>
        `;
    }

    renderResults() {
        return `
            <div class="results-section">
                <h3>Results</h3>
                <div class="results-placeholder">
                    <p>📊 No submissions yet</p>
                </div>
            </div>
        `;
    }
}

// Export to global scope
window.TeacherDashboard = TeacherDashboard;