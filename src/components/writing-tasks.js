// src/components/writing-tasks.js
// Writing Tasks Manager for Letters and Essays - WAEC Standard
// Supports: Formal Letters, Informal Letters, Narrative, Descriptive, Expository Essays

class WritingTaskManager {
    constructor() {
        this.writingTypes = {
            formal_letter: 'Formal Letter',
            informal_letter: 'Informal Letter',
            narrative_essay: 'Narrative Essay',
            descriptive_essay: 'Descriptive Essay',
            expository_essay: 'Expository Essay'
        };
        
        this.selectedType = null;
    }

    // Show writing task modal
    showWritingTaskModal() {
        const modalHtml = `
            <div class="question-modal writing-task-modal" id="writingTaskModal">
                <div class="modal-content large-modal">
                    <div class="modal-header">
                        <h4>✍️ Add Writing Task (Letter/Essay)</h4>
                        <button type="button" class="close-modal" data-modal-close>&times;</button>
                    </div>
                    
                    <div class="modal-tabs">
                        <button class="tab-btn active" data-tab="select-type">Select Type</button>
                        <button class="tab-btn" data-tab="configure-task" id="configureTab" disabled>Configure Task</button>
                    </div>
                    
                    <div class="modal-body">
                        <!-- STEP 1: Select Writing Type -->
                        <div id="select-type-tab" class="tab-content active">
                            <div class="writing-type-selection">
                                <h5>Choose Writing Task Type:</h5>
                                <p class="selection-hint">Select the type of writing task you want to create</p>
                                
                                <div class="writing-types-grid">
                                    <div class="writing-type-card" data-type="formal_letter">
                                        <div class="type-icon">📧</div>
                                        <h6>Formal Letter</h6>
                                        <p>Business letters, applications, complaints</p>
                                        <div class="type-features">
                                            <span class="feature-tag">Address Format</span>
                                            <span class="feature-tag">Formal Tone</span>
                                        </div>
                                    </div>
                                    
                                    <div class="writing-type-card" data-type="informal_letter">
                                        <div class="type-icon">💌</div>
                                        <h6>Informal Letter</h6>
                                        <p>Personal letters to friends/family</p>
                                        <div class="type-features">
                                            <span class="feature-tag">Casual Tone</span>
                                            <span class="feature-tag">Personal</span>
                                        </div>
                                    </div>
                                    
                                    <div class="writing-type-card" data-type="narrative_essay">
                                        <div class="type-icon">📖</div>
                                        <h6>Narrative Essay</h6>
                                        <p>Tell a story with plot and characters</p>
                                        <div class="type-features">
                                            <span class="feature-tag">Storytelling</span>
                                            <span class="feature-tag">Dialogue</span>
                                        </div>
                                    </div>
                                    
                                    <div class="writing-type-card" data-type="descriptive_essay">
                                        <div class="type-icon">🎨</div>
                                        <h6>Descriptive Essay</h6>
                                        <p>Describe scenes, places, or experiences</p>
                                        <div class="type-features">
                                            <span class="feature-tag">Imagery</span>
                                            <span class="feature-tag">Sensory Details</span>
                                        </div>
                                    </div>
                                    
                                    <div class="writing-type-card" data-type="expository_essay">
                                        <div class="type-icon">📝</div>
                                        <h6>Expository Essay</h6>
                                        <p>Explain, inform, or analyze topics</p>
                                        <div class="type-features">
                                            <span class="feature-tag">Logical</span>
                                            <span class="feature-tag">Informative</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- STEP 2: Configure Writing Task -->
                        <div id="configure-task-tab" class="tab-content">
                            <div class="writing-task-configuration">
                                <div class="selected-type-banner" id="selectedTypeBanner">
                                    <!-- Will be populated dynamically -->
                                </div>
                                
                                <form id="writingTaskForm">
                                    <!-- Topic/Prompt -->
                                    <div class="form-group">
                                        <label for="writingPrompt">Writing Prompt/Topic *</label>
                                        <textarea id="writingPrompt" class="form-control" rows="4" 
                                                  placeholder="Enter the writing prompt or topic..."></textarea>
                                        <small class="form-hint">Clear, specific instructions for the student</small>
                                    </div>
                                    
                                    <!-- Marks (WAEC Standard: 50 marks) -->
                                    <div class="form-row">
                                        <div class="form-group">
                                            <label for="writingMarks">Total Marks *</label>
                                            <input type="number" id="writingMarks" class="form-control" 
                                                   value="50" min="10" max="100">
                                            <small class="form-hint">WAEC Standard: 50 marks</small>
                                        </div>
                                        
                                        <div class="form-group">
                                            <label for="writingTimeLimit">Suggested Time (minutes)</label>
                                            <input type="number" id="writingTimeLimit" class="form-control" 
                                                   value="45" min="15" max="120">
                                            <small class="form-hint">Recommended: 45-60 mins</small>
                                        </div>
                                    </div>
                                    
                                    <!-- Word Count Requirements -->
                                    <div class="word-count-section">
                                        <h6>📏 Word Count Requirements</h6>
                                        <div class="form-row">
                                            <div class="form-group">
                                                <label for="minWords">Minimum Words *</label>
                                                <input type="number" id="minWords" class="form-control" 
                                                       value="250" min="100" max="1000">
                                            </div>
                                            
                                            <div class="form-group">
                                                <label for="recommendedWords">Recommended Words</label>
                                                <input type="number" id="recommendedWords" class="form-control" 
                                                       value="450" min="200" max="1000">
                                                <small class="form-hint">WAEC: 450+ words</small>
                                            </div>
                                            
                                            <div class="form-group">
                                                <label for="maxWords">Maximum Words</label>
                                                <input type="number" id="maxWords" class="form-control" 
                                                       value="600" min="300" max="1500">
                                            </div>
                                        </div>
                                        <div class="info-box waec-info">
                                            <span class="info-icon">ℹ️</span>
                                            <p><strong>WAEC Standard:</strong> Essays/letters should be at least 450 words. 
                                            Below this, Mechanical Accuracy marks are reduced proportionally.</p>
                                        </div>
                                    </div>
                                    
                                    <!-- Type-Specific Guidelines -->
                                    <div id="typeSpecificGuidelines">
                                        <!-- Will be populated based on selected type -->
                                    </div>
                                    
                                    <!-- Sample/Model Answer (Optional) -->
                                    <div class="form-group">
                                        <label for="sampleAnswer">Sample/Model Answer (Optional)</label>
                                        <textarea id="sampleAnswer" class="form-control" rows="6" 
                                                  placeholder="Provide a model answer for reference (optional but recommended)..."></textarea>
                                        <small class="form-hint">Helps students understand expectations</small>
                                    </div>
                                    
                                    <!-- Additional Instructions -->
                                    <div class="form-group">
                                        <label for="additionalInstructions">Additional Instructions (Optional)</label>
                                        <textarea id="additionalInstructions" class="form-control" rows="3" 
                                                  placeholder="Any special requirements or guidelines..."></textarea>
                                    </div>
                                </form>
                                
                                <div class="form-actions">
                                    <button type="button" class="btn btn-secondary" id="backToTypeSelection">
                                        ← Back to Type Selection
                                    </button>
                                    <button type="button" class="btn btn-success" id="addWritingTaskBtn">
                                        ✅ Add Writing Task
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        this.bindWritingModalEvents();
    }

    // Bind events for writing task modal
    bindWritingModalEvents() {
        console.log('🔧 Binding writing modal events...');
        
        const modal = document.querySelector('.writing-task-modal');
        if (!modal) {
            console.error('❌ Modal not found!');
            return;
        }

        // USE EVENT DELEGATION ON THE MODAL FOR ALL CLICKS
        modal.addEventListener('click', (e) => {
            // Close button
            if (e.target.closest('[data-modal-close]')) {
                e.preventDefault();
                e.stopPropagation();
                console.log('❌ Close button clicked');
                this.closeModal();
                return;
            }

            // Writing type selection cards
            const card = e.target.closest('.writing-type-card');
            if (card) {
                const type = card.dataset.type;
                console.log('✅ Card clicked:', type);
                this.selectWritingType(type);
                return;
            }

            // Tab buttons
            const tabBtn = e.target.closest('.tab-btn');
            if (tabBtn) {
                e.preventDefault();
                const tabName = tabBtn.dataset.tab;
                console.log('📑 Tab clicked:', tabName);
                this.switchTab(tabName);
                return;
            }

            // Back to type selection button
            if (e.target.id === 'backToTypeSelection' || e.target.closest('#backToTypeSelection')) {
                e.preventDefault();
                e.stopPropagation();
                console.log('⬅️ Back button clicked');
                this.goBackToTypeSelection();
                return;
            }

            // Add writing task button - THE CRITICAL FIX
            if (e.target.id === 'addWritingTaskBtn' || e.target.closest('#addWritingTaskBtn')) {
                e.preventDefault();
                e.stopPropagation();
                console.log('➕ Add writing task clicked');
                this.addWritingTask();
                return;
            }
        });

        // Auto-populate word counts based on type
        const minWordsInput = document.getElementById('minWords');
        const maxWordsInput = document.getElementById('maxWords');
        
        if (minWordsInput) {
            minWordsInput.addEventListener('change', () => {
                this.validateWordCounts();
            });
        }
        
        if (maxWordsInput) {
            maxWordsInput.addEventListener('change', () => {
                this.validateWordCounts();
            });
        }
        
        console.log('✅ Writing modal events bound successfully');
    }

    // Switch between tabs
    switchTab(tabName) {
        console.log('🔄 Switching to tab:', tabName);
        
        // Remove active class from all tabs and contents
        document.querySelectorAll('.modal-tabs .tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Add active class to clicked tab
        const targetTab = document.querySelector(`[data-tab="${tabName}"]`);
        if (targetTab) {
            targetTab.classList.add('active');
        }
        
        // Show corresponding content
        const targetContent = document.getElementById(`${tabName}-tab`);
        if (targetContent) {
            targetContent.classList.add('active');
            console.log('✅ Tab switched successfully');
        } else {
            console.error('❌ Tab content not found:', `${tabName}-tab`);
        }
    }

    // Select writing type and move to configuration
    selectWritingType(type) {
        this.selectedType = type;
        
        // Enable and switch to configure tab
        const configureTab = document.getElementById('configureTab');
        configureTab.disabled = false;
        configureTab.click();
        
        // Update selected type banner
        this.updateSelectedTypeBanner();
        
        // Load type-specific guidelines
        this.loadTypeSpecificGuidelines(type);
        
        // Set default word counts based on type
        this.setDefaultWordCounts(type);
    }

    // Update the selected type banner
    updateSelectedTypeBanner() {
        const banner = document.getElementById('selectedTypeBanner');
        const typeInfo = this.getTypeInfo(this.selectedType);
        
        banner.innerHTML = `
            <div class="type-banner-content">
                <span class="type-banner-icon">${typeInfo.icon}</span>
                <div class="type-banner-text">
                    <h6>${typeInfo.name}</h6>
                    <p>${typeInfo.description}</p>
                </div>
            </div>
        `;
    }

    // Get type information
    getTypeInfo(type) {
        const typeMap = {
            formal_letter: {
                icon: '📧',
                name: 'Formal Letter',
                description: 'Business, application, or complaint letter'
            },
            informal_letter: {
                icon: '💌',
                name: 'Informal Letter',
                description: 'Personal letter to friends or family'
            },
            narrative_essay: {
                icon: '📖',
                name: 'Narrative Essay',
                description: 'Story with plot, characters, and dialogue'
            },
            descriptive_essay: {
                icon: '🎨',
                name: 'Descriptive Essay',
                description: 'Vivid description using sensory details'
            },
            expository_essay: {
                icon: '📝',
                name: 'Expository Essay',
                description: 'Informative, explanatory writing'
            }
        };
        
        return typeMap[type] || typeMap.narrative_essay;
    }

    // Load type-specific guidelines
    loadTypeSpecificGuidelines(type) {
        const guidelinesContainer = document.getElementById('typeSpecificGuidelines');
        
        const guidelines = {
            formal_letter: `
                <div class="type-guidelines formal-letter-guidelines">
                    <h6>📋 Formal Letter Requirements (WAEC)</h6>
                    <ul class="guidelines-list">
                        <li><strong>Address Format:</strong> Sender's address (top right), Date, Receiver's address (left)</li>
                        <li><strong>Salutation:</strong> Dear Sir/Madam, Dear Mr./Mrs. [Name]</li>
                        <li><strong>Subject/Title:</strong> Clear subject line</li>
                        <li><strong>Tone:</strong> Professional, respectful, no contractions or slang</li>
                        <li><strong>Structure:</strong> Introduction, Body (2-3 paragraphs), Conclusion</li>
                        <li><strong>Closing:</strong> Yours faithfully/sincerely, Signature, Name</li>
                    </ul>
                    <div class="example-box">
                        <strong>Example Prompt:</strong> "Write a letter to your principal requesting permission to organize a charity event."
                    </div>
                </div>
            `,
            informal_letter: `
                <div class="type-guidelines informal-letter-guidelines">
                    <h6>📋 Informal Letter Requirements (WAEC)</h6>
                    <ul class="guidelines-list">
                        <li><strong>Address:</strong> Sender's address, Date</li>
                        <li><strong>Salutation:</strong> Dear [First Name], Hi [Name]</li>
                        <li><strong>Tone:</strong> Friendly, personal, conversational</li>
                        <li><strong>Structure:</strong> Opening greeting, Body (share news/feelings), Closing</li>
                        <li><strong>Closing:</strong> Yours lovingly, Best wishes, Your friend, etc.</li>
                        <li><strong>Style:</strong> Can use contractions, colloquial expressions</li>
                    </ul>
                    <div class="example-box">
                        <strong>Example Prompt:</strong> "Write a letter to your friend describing your recent holiday experience."
                    </div>
                </div>
            `,
            narrative_essay: `
                <div class="type-guidelines narrative-guidelines">
                    <h6>📋 Narrative Essay Requirements (WAEC)</h6>
                    <ul class="guidelines-list">
                        <li><strong>Plot Structure:</strong> Clear beginning, middle, and end</li>
                        <li><strong>Characters:</strong> Well-developed characters with motivations</li>
                        <li><strong>Conflict:</strong> Central problem or challenge</li>
                        <li><strong>Dialogue:</strong> Use dialogue to bring story to life</li>
                        <li><strong>Descriptive Language:</strong> Show, don't tell; use vivid details</li>
                        <li><strong>Point of View:</strong> First or third person narrative</li>
                    </ul>
                    <div class="example-box">
                        <strong>Example Prompt:</strong> "Write a story about a time when you had to make a difficult decision."
                    </div>
                </div>
            `,
            descriptive_essay: `
                <div class="type-guidelines descriptive-guidelines">
                    <h6>📋 Descriptive Essay Requirements (WAEC)</h6>
                    <ul class="guidelines-list">
                        <li><strong>Sensory Details:</strong> Use all five senses (sight, sound, smell, taste, touch)</li>
                        <li><strong>Figurative Language:</strong> Metaphors, similes, personification</li>
                        <li><strong>Organization:</strong> Spatial (left to right, top to bottom) or thematic</li>
                        <li><strong>Imagery:</strong> Create vivid mental pictures</li>
                        <li><strong>Specific Details:</strong> Avoid vague descriptions; be precise</li>
                        <li><strong>Tone:</strong> Match tone to subject (peaceful, exciting, somber, etc.)</li>
                    </ul>
                    <div class="example-box">
                        <strong>Example Prompt:</strong> "Describe a place that holds special meaning to you."
                    </div>
                </div>
            `,
            expository_essay: `
                <div class="type-guidelines expository-guidelines">
                    <h6>📋 Expository Essay Requirements (WAEC)</h6>
                    <ul class="guidelines-list">
                        <li><strong>Clear Thesis:</strong> State main idea in introduction</li>
                        <li><strong>Logical Organization:</strong> Cause-effect, compare-contrast, problem-solution</li>
                        <li><strong>Evidence:</strong> Facts, examples, explanations to support points</li>
                        <li><strong>Transitions:</strong> Use linking words (furthermore, however, therefore)</li>
                        <li><strong>Objective Tone:</strong> Informative, not persuasive or emotional</li>
                        <li><strong>Conclusion:</strong> Summarize main points clearly</li>
                    </ul>
                    <div class="example-box">
                        <strong>Example Prompt:</strong> "Explain the causes and effects of social media on teenagers."
                    </div>
                </div>
            `
        };
        
        guidelinesContainer.innerHTML = guidelines[type] || '';
    }

    // Set default word counts based on type
    setDefaultWordCounts(type) {
        const defaults = {
            formal_letter: { min: 200, recommended: 400, max: 500 },
            informal_letter: { min: 200, recommended: 400, max: 500 },
            narrative_essay: { min: 300, recommended: 450, max: 600 },
            descriptive_essay: { min: 250, recommended: 450, max: 600 },
            expository_essay: { min: 300, recommended: 450, max: 600 }
        };
        
        const wordCounts = defaults[type] || defaults.narrative_essay;
        
        document.getElementById('minWords').value = wordCounts.min;
        document.getElementById('recommendedWords').value = wordCounts.recommended;
        document.getElementById('maxWords').value = wordCounts.max;
    }

    // Validate word counts
    validateWordCounts() {
        const minWords = parseInt(document.getElementById('minWords').value) || 0;
        const recommendedWords = parseInt(document.getElementById('recommendedWords').value) || 0;
        const maxWords = parseInt(document.getElementById('maxWords').value) || 0;
        
        if (minWords > recommendedWords) {
            document.getElementById('recommendedWords').value = minWords;
        }
        
        if (recommendedWords > maxWords) {
            document.getElementById('maxWords').value = recommendedWords;
        }
    }

    // Go back to type selection
    goBackToTypeSelection() {
        this.selectedType = null;
        
        // Disable configure tab
        const configureTab = document.getElementById('configureTab');
        configureTab.disabled = true;
        
        // Switch to select type tab
        document.querySelector('[data-tab="select-type"]').click();
        
        // Clear form
        document.getElementById('writingTaskForm')?.reset();
    }

    // Add writing task
    addWritingTask() {
        console.log('🚀 addWritingTask() called');
        console.log('📌 window.teacherDashboard:', window.teacherDashboard);
        
        const prompt = document.getElementById('writingPrompt').value.trim();
        const marks = parseInt(document.getElementById('writingMarks').value) || 50;
        const timeLimit = parseInt(document.getElementById('writingTimeLimit').value) || 45;
        const minWords = parseInt(document.getElementById('minWords').value) || 250;
        const recommendedWords = parseInt(document.getElementById('recommendedWords').value) || 450;
        const maxWords = parseInt(document.getElementById('maxWords').value) || 600;
        const sampleAnswer = document.getElementById('sampleAnswer').value.trim();
        const additionalInstructions = document.getElementById('additionalInstructions').value.trim();
        
        // Validation
        if (!prompt) {
            alert('Please enter a writing prompt/topic');
            return;
        }
        
        if (minWords > recommendedWords || recommendedWords > maxWords) {
            alert('Word counts must be: Minimum ≤ Recommended ≤ Maximum');
            return;
        }
        
        // Create writing task object
        const writingTask = {
            id: window.Utils.generateId(),
            type: 'writing',
            writingType: this.selectedType,
            text: prompt,
            marks: marks,
            timeLimit: timeLimit,
            wordCount: {
                min: minWords,
                recommended: recommendedWords,
                max: maxWords
            },
            sampleAnswer: sampleAnswer,
            additionalInstructions: additionalInstructions,
            rubric: this.getWAECRubric(this.selectedType)
        };
        
        console.log('📝 Writing task object created:', writingTask);
        
        // Call teacher dashboard method to display question
        if (window.teacherDashboard && window.teacherDashboard.displayWritingTaskInList) {
            console.log('✅ Calling displayWritingTaskInList...');
            window.teacherDashboard.displayWritingTaskInList(writingTask);
            alert('Writing task added successfully!');
            this.closeModal();
        } else {
            console.error('❌ Teacher dashboard not found or method missing');
            console.error('window.teacherDashboard:', window.teacherDashboard);
            alert('Error: Unable to add writing task. Check console for details.');
        }
    }

    // Get WAEC rubric for writing type
    getWAECRubric(type) {
        // Basic WAEC COEM structure
        return {
            content: 10,
            organisation: 10,
            expression: 20,
            mechanical: 10,
            total: 50,
            type: type
        };
    }

    // Close modal
    closeModal() {
        const modals = document.querySelectorAll('.writing-task-modal');
        modals.forEach(modal => modal.remove());
    }

    // Generate writing task display HTML for questions list
    static generateWritingTaskHTML(task, questionNumber) {
        const typeInfo = WritingTaskManager.prototype.getTypeInfo.call({ selectedType: task.writingType }, task.writingType);
        
        return `
            <div class="question-item writing-task-item" data-question-id="${task.id}" data-question-type="writing" data-writing-type="${task.writingType}">
                <div class="question-header">
                    <h5>
                        Question ${questionNumber} (${typeInfo.name}) - ${task.marks} marks
                        <span class="waec-badge">WAEC COEM</span>
                    </h5>
                    <button type="button" class="btn btn-sm btn-danger" onclick="teacherDashboard.removeQuestion('${task.id}')">
                        Delete
                    </button>
                </div>
                
                <div class="question-preview writing-task-preview">
                    <div class="writing-task-header">
                        <span class="writing-type-icon">${typeInfo.icon}</span>
                        <div class="writing-task-info">
                            <strong>Type:</strong> ${typeInfo.name}
                        </div>
                    </div>
                    
                    <div class="writing-prompt">
                        <strong>Prompt:</strong>
                        <p>${task.text}</p>
                    </div>
                    
                    <div class="writing-requirements">
                        <div class="requirement-item">
                            <span class="req-label">📏 Word Count:</span>
                            <span class="req-value">${task.wordCount.min} - ${task.wordCount.max} words (Recommended: ${task.wordCount.recommended})</span>
                        </div>
                        <div class="requirement-item">
                            <span class="req-label">⏱️ Time:</span>
                            <span class="req-value">${task.timeLimit} minutes</span>
                        </div>
                        <div class="requirement-item">
                            <span class="req-label">📊 Grading:</span>
                            <span class="req-value">WAEC COEM (Content 10 + Organisation 10 + Expression 20 + Mechanical 10 = 50 marks)</span>
                        </div>
                    </div>
                    
                    ${task.additionalInstructions ? `
                        <div class="additional-instructions">
                            <strong>Additional Instructions:</strong>
                            <p>${task.additionalInstructions}</p>
                        </div>
                    ` : ''}
                    
                    ${task.sampleAnswer ? `
                        <div class="sample-answer-indicator">
                            <span class="indicator-icon">✅</span>
                            <span>Sample answer provided</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }
}

// Make WritingTaskManager globally available
window.WritingTaskManager = WritingTaskManager;