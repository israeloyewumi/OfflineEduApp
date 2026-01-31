// reportCard.js - Updated to work without require() in secure Electron environment

class ReportCardGenerator {
    constructor(authManager) {
        this.authManager = authManager;
        this.currentUser = authManager.getCurrentUser();
    }

    // Generate comprehensive report card HTML
    generateReportCard() {
        const submissions = this.loadStudentSubmissions();
        const assessments = this.loadAvailableAssessments();
        
        if (submissions.length === 0) {
            alert('You have no completed assessments yet. Take some assessments first!');
            return null;
        }

        // Calculate overall statistics
        const stats = this.calculateOverallStatistics(submissions);
        
        const reportHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Report Card - ${this.currentUser.name}</title>
                <style>
                    ${this.getReportCardStyles()}
                </style>
            </head>
            <body>
                <div class="report-card-container">
                    <!-- School Header -->
                    <div class="school-header">
                        <div class="school-logo">🎓</div>
                        <div class="school-info">
                            <h1 class="school-name">PETRA LEADERSHIP ACADEMY</h1>
                            <p class="school-motto">Excellence • Leadership • Character</p>
                            <p class="school-address">Offline Educational Platform</p>
                        </div>
                        <div class="school-logo">📚</div>
                    </div>

                    <!-- Report Title -->
                    <div class="report-title">
                        <h2>STUDENT PROGRESS REPORT</h2>
                        <div class="report-meta">
                            <span>Academic Session: ${new Date().getFullYear()}</span>
                            <span>Generated: ${new Date().toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                            })}</span>
                        </div>
                    </div>

<!-- Student Information -->
<div class="student-info-section">
    <h3>Student Information</h3>
    <div class="info-grid">
        <div class="info-item">
            <span class="info-label">Student Name:</span>
            <span class="info-value">${this.currentUser.name}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Grade/Class:</span>
            <span class="info-value">${this.currentUser.grade || 'Not Specified'}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Total Assessments:</span>
            <span class="info-value">${submissions.length}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Average Score:</span>
            <span class="info-value grade-${this.getGradeClass(stats.averagePercentage)}">${stats.averagePercentage}%</span>
        </div>
    </div>
</div>
                    <!-- Overall Performance Summary -->
                    <div class="performance-summary-section">
                        <h3>Overall Performance Summary</h3>
                        <div class="summary-cards">
                            <div class="summary-card">
                                <div class="summary-icon">🎯</div>
                                <div class="summary-content">
                                    <div class="summary-value">${stats.totalScore}</div>
                                    <div class="summary-label">Total Points Earned</div>
                                </div>
                            </div>
                            <div class="summary-card">
                                <div class="summary-icon">📊</div>
                                <div class="summary-content">
                                    <div class="summary-value">${stats.averagePercentage}%</div>
                                    <div class="summary-label">Average Performance</div>
                                </div>
                            </div>
                            <div class="summary-card">
                                <div class="summary-icon">🏆</div>
                                <div class="summary-content">
                                    <div class="summary-value">${stats.highestScore}%</div>
                                    <div class="summary-label">Highest Score</div>
                                </div>
                            </div>
                            <div class="summary-card">
                                <div class="summary-icon">⭐</div>
                                <div class="summary-content">
                                    <div class="summary-value">${stats.grade}</div>
                                    <div class="summary-label">Overall Grade</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Assessment Results Table -->
                    <div class="results-table-section">
                        <h3>Assessment Results</h3>
                        <table class="results-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Assessment Title</th>
                                    <th>Type</th>
                                    <th>Date</th>
                                    <th>Score</th>
                                    <th>Percentage</th>
                                    <th>Grade</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${submissions.map((submission, index) => {
                                    const percentage = Math.round((submission.score / submission.totalMarks) * 100);
                                    const grade = this.calculateLetterGrade(percentage);
                                    const assessment = assessments.find(a => a.id === submission.assessmentId);
                                    const type = assessment ? assessment.type : 'Assessment';
                                    
                                    return `
                                        <tr>
                                            <td>${index + 1}</td>
                                            <td class="assessment-title">${submission.assessmentTitle}</td>
                                            <td><span class="type-badge type-${type}">${type.toUpperCase()}</span></td>
                                            <td>${new Date(submission.submittedAt).toLocaleDateString()}</td>
                                            <td class="score-cell">${submission.score} / ${submission.totalMarks}</td>
                                            <td class="percentage-cell grade-${this.getGradeClass(percentage)}">${percentage}%</td>
                                            <td class="grade-cell grade-${this.getGradeClass(percentage)}">${grade}</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>

                    <!-- Performance Analysis -->
                    <div class="performance-analysis-section">
                        <h3>Performance Analysis</h3>
                        <div class="analysis-grid">
                            ${this.generatePerformanceAnalysis(submissions)}
                        </div>
                    </div>

                    <!-- Grade Scale Reference -->
                    <div class="grade-scale-section">
                        <h3>Grading Scale</h3>
                        <div class="grade-scale">
                            <div class="grade-item">
                                <span class="grade-letter grade-excellent">A</span>
                                <span class="grade-range">90-100%</span>
                                <span class="grade-desc">Excellent</span>
                            </div>
                            <div class="grade-item">
                                <span class="grade-letter grade-good">B</span>
                                <span class="grade-range">80-89%</span>
                                <span class="grade-desc">Good</span>
                            </div>
                            <div class="grade-item">
                                <span class="grade-letter grade-average">C</span>
                                <span class="grade-range">70-79%</span>
                                <span class="grade-desc">Average</span>
                            </div>
                            <div class="grade-item">
                                <span class="grade-letter grade-below-average">D</span>
                                <span class="grade-range">60-69%</span>
                                <span class="grade-desc">Below Average</span>
                            </div>
                            <div class="grade-item">
                                <span class="grade-letter grade-poor">F</span>
                                <span class="grade-range">Below 60%</span>
                                <span class="grade-desc">Needs Improvement</span>
                            </div>
                        </div>
                    </div>

                    <!-- Teacher's Comments -->
                    <div class="comments-section">
                        <h3>Automated Performance Feedback</h3>
                        <div class="comment-box">
                            ${this.generateFeedback(stats)}
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="report-footer">
                        <div class="footer-section">
                            <div class="signature-line">
                                <p>_______________________</p>
                                <p class="signature-label">Parent/Guardian Signature</p>
                            </div>
                            <div class="signature-line">
                                <p>_______________________</p>
                                <p class="signature-label">Date</p>
                            </div>
                        </div>
                        <div class="footer-note">
                            <p>This is an automatically generated report card from PETRA LEADERSHIP ACADEMY's Offline Educational Platform.</p>
                            <p class="generated-date">Generated on ${new Date().toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <!-- Print/Export Buttons (hidden when printing) -->
                <div class="action-buttons no-print">
                    <button onclick="window.print()" class="btn-print">🖨️ Print Report Card</button>
                    <button onclick="window.close()" class="btn-close">✖️ Close</button>
                </div>
            </body>
            </html>
        `;

        return reportHtml;
    }

    // Load student submissions
    loadStudentSubmissions() {
        try {
            const saved = localStorage.getItem(`submissions_${this.currentUser.id}`);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading submissions:', error);
            return [];
        }
    }

    // Load available assessments
    loadAvailableAssessments() {
        try {
            const saved = localStorage.getItem(`imported_assessments_${this.currentUser.id}`);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading assessments:', error);
            return [];
        }
    }

    // Calculate overall statistics
    calculateOverallStatistics(submissions) {
        if (submissions.length === 0) {
            return {
                totalScore: 0,
                totalPossible: 0,
                averagePercentage: 0,
                highestScore: 0,
                lowestScore: 0,
                grade: 'N/A'
            };
        }

        const totalScore = submissions.reduce((sum, sub) => sum + sub.score, 0);
        const totalPossible = submissions.reduce((sum, sub) => sum + sub.totalMarks, 0);
        const percentages = submissions.map(sub => Math.round((sub.score / sub.totalMarks) * 100));
        
        const averagePercentage = Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
        const highestScore = Math.max(...percentages);
        const lowestScore = Math.min(...percentages);
        const grade = this.calculateLetterGrade(averagePercentage);

        return {
            totalScore,
            totalPossible,
            averagePercentage,
            highestScore,
            lowestScore,
            grade
        };
    }

    // Calculate letter grade
    calculateLetterGrade(percentage) {
        if (percentage >= 90) return 'A';
        if (percentage >= 80) return 'B';
        if (percentage >= 70) return 'C';
        if (percentage >= 60) return 'D';
        return 'F';
    }

    // Get grade class for styling
    getGradeClass(percentage) {
        if (percentage >= 90) return 'excellent';
        if (percentage >= 80) return 'good';
        if (percentage >= 70) return 'average';
        if (percentage >= 60) return 'below-average';
        return 'poor';
    }

    // Generate performance analysis
    generatePerformanceAnalysis(submissions) {
        const assessmentTypes = {};
        
        submissions.forEach(submission => {
            const percentage = Math.round((submission.score / submission.totalMarks) * 100);
            const type = 'General';
            
            if (!assessmentTypes[type]) {
                assessmentTypes[type] = {
                    count: 0,
                    totalPercentage: 0
                };
            }
            
            assessmentTypes[type].count++;
            assessmentTypes[type].totalPercentage += percentage;
        });

        const strengths = [];
        const improvements = [];
        
        submissions.forEach(submission => {
            const percentage = Math.round((submission.score / submission.totalMarks) * 100);
            if (percentage >= 80) {
                strengths.push(submission.assessmentTitle);
            } else if (percentage < 70) {
                improvements.push(submission.assessmentTitle);
            }
        });

        return `
            <div class="analysis-card">
                <h4>📈 Strengths</h4>
                <ul>
                    ${strengths.length > 0 
                        ? strengths.slice(0, 3).map(title => `<li>${title}</li>`).join('')
                        : '<li>Continue working hard to identify your strengths!</li>'}
                </ul>
            </div>
            <div class="analysis-card">
                <h4>🎯 Areas for Improvement</h4>
                <ul>
                    ${improvements.length > 0 
                        ? improvements.slice(0, 3).map(title => `<li>${title}</li>`).join('')
                        : '<li>Great job! Keep up the excellent work!</li>'}
                </ul>
            </div>
        `;
    }

    // Generate automated feedback
    generateFeedback(stats) {
        const percentage = stats.averagePercentage;
        let feedback = '';

        if (percentage >= 90) {
            feedback = `
                <p><strong>Outstanding Performance!</strong></p>
                <p>${this.currentUser.name} has demonstrated exceptional academic excellence throughout the assessment period. 
                The student consistently achieves high marks and shows a strong understanding of the subject matter. 
                This level of performance reflects dedication, hard work, and a genuine passion for learning.</p>
                <p><em>Recommendation:</em> Continue to challenge yourself with advanced materials and consider helping peers who may need support.</p>
            `;
        } else if (percentage >= 80) {
            feedback = `
                <p><strong>Excellent Work!</strong></p>
                <p>${this.currentUser.name} has shown strong academic performance with consistent high achievement. 
                The student demonstrates a solid grasp of the course content and applies knowledge effectively. 
                With continued effort, even higher levels of excellence can be achieved.</p>
                <p><em>Recommendation:</em> Focus on mastering challenging concepts and aim for perfection in all assessments.</p>
            `;
        } else if (percentage >= 70) {
            feedback = `
                <p><strong>Good Progress!</strong></p>
                <p>${this.currentUser.name} is making good academic progress and shows satisfactory understanding of the material. 
                There is clear potential for improvement with more focused study and regular practice.</p>
                <p><em>Recommendation:</em> Dedicate more time to reviewing difficult topics and seek clarification when needed.</p>
            `;
        } else if (percentage >= 60) {
            feedback = `
                <p><strong>Needs Improvement</strong></p>
                <p>${this.currentUser.name} is showing effort but needs to strengthen fundamental understanding of the course material. 
                More consistent study habits and active participation would greatly benefit academic performance.</p>
                <p><em>Recommendation:</em> Establish a regular study schedule, seek help from teachers, and practice more frequently.</p>
            `;
        } else {
            feedback = `
                <p><strong>Immediate Attention Required</strong></p>
                <p>${this.currentUser.name} requires additional support to improve academic performance. 
                It is important to identify specific challenges and work closely with teachers and parents to develop an improvement plan.</p>
                <p><em>Recommendation:</em> Schedule one-on-one tutoring sessions, review basic concepts, and maintain open communication with instructors.</p>
            `;
        }

        return feedback;
    }

    // Get comprehensive CSS styles for report card
    getReportCardStyles() {
        return `
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                font-family: 'Georgia', 'Times New Roman', serif;
                background: #f5f5f5;
                padding: 20px;
            }

            .report-card-container {
                max-width: 1000px;
                margin: 0 auto;
                background: white;
                padding: 40px;
                box-shadow: 0 0 20px rgba(0,0,0,0.1);
            }

            .school-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 30px;
                background: linear-gradient(135deg, #d71b46 0%, #a53160 100%);
                color: white;
                border-radius: 10px;
                margin-bottom: 30px;
                box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
            }

            .school-logo {
                font-size: 4rem;
            }

            .school-info {
                text-align: center;
                flex: 1;
            }

            .school-name {
                font-size: 2.5rem;
                font-weight: bold;
                margin-bottom: 10px;
                letter-spacing: 2px;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
            }

            .school-motto {
                font-size: 1.1rem;
                font-style: italic;
                margin-bottom: 5px;
                opacity: 0.95;
            }

            .school-address {
                font-size: 0.95rem;
                opacity: 0.9;
            }

            .report-title {
                text-align: center;
                margin-bottom: 30px;
                padding: 20px;
                background: #f8f9fa;
                border-left: 5px solid #667eea;
            }

            .report-title h2 {
                font-size: 2rem;
                color: #2d3748;
                margin-bottom: 10px;
                letter-spacing: 1px;
            }

            .report-meta {
                display: flex;
                justify-content: center;
                gap: 30px;
                color: #666;
                font-size: 0.95rem;
            }

            .student-info-section {
                margin-bottom: 30px;
                border: 2px solid #e2e8f0;
                border-radius: 10px;
                padding: 25px;
                background: #fafafa;
            }

            .student-info-section h3 {
                color: #667eea;
                margin-bottom: 20px;
                font-size: 1.5rem;
                border-bottom: 2px solid #667eea;
                padding-bottom: 10px;
            }

            .info-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 15px;
            }

            .info-item {
                display: flex;
                justify-content: space-between;
                padding: 10px;
                background: white;
                border-radius: 5px;
            }

            .info-label {
                font-weight: 600;
                color: #4a5568;
            }

            .info-value {
                font-weight: 700;
                color: #2d3748;
            }

            .performance-summary-section {
                margin-bottom: 30px;
            }

            .performance-summary-section h3 {
                color: #667eea;
                margin-bottom: 20px;
                font-size: 1.5rem;
                border-bottom: 2px solid #667eea;
                padding-bottom: 10px;
            }

            .summary-cards {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 20px;
            }

            .summary-card {
                background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
                border: 2px solid #e2e8f0;
                border-radius: 10px;
                padding: 20px;
                text-align: center;
                transition: transform 0.3s ease;
            }

            .summary-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            }

            .summary-icon {
                font-size: 2.5rem;
                margin-bottom: 10px;
            }

            .summary-value {
                font-size: 2rem;
                font-weight: bold;
                color: #667eea;
                margin-bottom: 5px;
            }

            .summary-label {
                font-size: 0.9rem;
                color: #666;
            }

            .results-table-section {
                margin-bottom: 30px;
            }

            .results-table-section h3 {
                color: #667eea;
                margin-bottom: 20px;
                font-size: 1.5rem;
                border-bottom: 2px solid #667eea;
                padding-bottom: 10px;
            }

            .results-table {
                width: 100%;
                border-collapse: collapse;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            }

            .results-table thead {
                background: linear-gradient(135deg, #d71b46, #a53160);
                color: white;
            }

            .results-table th {
                padding: 15px;
                text-align: left;
                font-weight: 600;
            }

            .results-table td {
                padding: 12px 15px;
                border-bottom: 1px solid #e2e8f0;
            }

            .results-table tbody tr:hover {
                background: #f7fafc;
            }

            .assessment-title {
                font-weight: 600;
                color: #2d3748;
            }

            .type-badge {
                padding: 4px 10px;
                border-radius: 12px;
                font-size: 0.75rem;
                font-weight: 700;
                text-transform: uppercase;
            }

            .type-classwork { background: #bee3f8; color: #2c5282; }
            .type-test { background: #feebc8; color: #7c2d12; }
            .type-exam { background: #fed7d7; color: #742a2a; }

            .score-cell {
                font-weight: 600;
                color: #4a5568;
            }

            .percentage-cell, .grade-cell {
                font-weight: 700;
                font-size: 1.1rem;
            }

            .grade-excellent { color: #38a169; }
            .grade-good { color: #3182ce; }
            .grade-average { color: #dd6b20; }
            .grade-below-average { color: #ed8936; }
            .grade-poor { color: #f56565; }

            .performance-analysis-section {
                margin-bottom: 30px;
            }

            .performance-analysis-section h3 {
                color: #667eea;
                margin-bottom: 20px;
                font-size: 1.5rem;
                border-bottom: 2px solid #667eea;
                padding-bottom: 10px;
            }

            .analysis-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
            }

            .analysis-card {
                background: #f7fafc;
                border: 2px solid #e2e8f0;
                border-radius: 10px;
                padding: 20px;
            }

            .analysis-card h4 {
                color: #2d3748;
                margin-bottom: 15px;
                font-size: 1.2rem;
            }

            .analysis-card ul {
                list-style: none;
                padding-left: 0;
            }

            .analysis-card li {
                padding: 8px 0;
                border-bottom: 1px solid #e2e8f0;
                color: #4a5568;
            }

            .analysis-card li:last-child {
                border-bottom: none;
            }

            .grade-scale-section {
                margin-bottom: 30px;
            }

            .grade-scale-section h3 {
                color: #667eea;
                margin-bottom: 20px;
                font-size: 1.5rem;
                border-bottom: 2px solid #667eea;
                padding-bottom: 10px;
            }

            .grade-scale {
                display: flex;
                justify-content: space-around;
                background: #f7fafc;
                padding: 20px;
                border-radius: 10px;
                border: 2px solid #e2e8f0;
            }

            .grade-item {
                text-align: center;
            }

            .grade-letter {
                display: block;
                width: 50px;
                height: 50px;
                line-height: 50px;
                border-radius: 50%;
                font-size: 1.5rem;
                font-weight: bold;
                margin: 0 auto 10px;
                color: white;
            }

            .grade-range {
                display: block;
                font-weight: 600;
                color: #4a5568;
                margin-bottom: 5px;
            }

            .grade-desc {
                display: block;
                font-size: 0.9rem;
                color: #718096;
            }

            .comments-section {
                margin-bottom: 30px;
            }

            .comments-section h3 {
                color: #667eea;
                margin-bottom: 20px;
                font-size: 1.5rem;
                border-bottom: 2px solid #667eea;
                padding-bottom: 10px;
            }

            .comment-box {
                background: #fffbeb;
                border: 2px solid #fbbf24;
                border-radius: 10px;
                padding: 25px;
                line-height: 1.8;
                color: #78350f;
            }

            .comment-box p {
                margin-bottom: 15px;
            }

            .comment-box strong {
                color: #92400e;
                font-size: 1.1rem;
            }

            .comment-box em {
                color: #b45309;
            }

            .report-footer {
                margin-top: 40px;
                padding-top: 30px;
                border-top: 2px solid #e2e8f0;
            }

            .footer-section {
                display: flex;
                justify-content: space-around;
                margin-bottom: 30px;
            }

            .signature-line {
                text-align: center;
            }

            .signature-line p {
                margin: 10px 0;
            }

            .signature-label {
                font-weight: 600;
                color: #4a5568;
            }

            .footer-note {
                text-align: center;
                color: #718096;
                font-size: 0.9rem;
                font-style: italic;
            }

            .generated-date {
                margin-top: 10px;
                font-size: 0.85rem;
            }

            .action-buttons {
                position: fixed;
                bottom: 30px;
                right: 30px;
                display: flex;
                gap: 15px;
                z-index: 1000;
            }

            .action-buttons button {
                padding: 15px 30px;
                border: none;
                border-radius: 10px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            }

            .btn-print {
                background: linear-gradient(135deg, #667eea, #764ba2);
                color: white;
            }

            .btn-print:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
            }

            .btn-close {
                background: #e2e8f0;
                color: #2d3748;
            }

            .btn-close:hover {
                background: #cbd5e0;
                transform: translateY(-2px);
            }

            @media print {
                body {
                    background: white;
                    padding: 0;
                }

                .report-card-container {
                    box-shadow: none;
                    padding: 20px;
                }

                .no-print {
                    display: none !important;
                }

                .action-buttons {
                    display: none !important;
                }

                .summary-card:hover {
                    transform: none;
                }

                @page {
                    margin: 1cm;
                }
            }

            @media (max-width: 768px) {
                .summary-cards {
                    grid-template-columns: 1fr 1fr;
                }

                .analysis-grid {
                    grid-template-columns: 1fr;
                }

                .info-grid {
                    grid-template-columns: 1fr;
                }

                .grade-scale {
                    flex-wrap: wrap;
                    gap: 15px;
                }

                .school-header {
                    flex-direction: column;
                    text-align: center;
                }

                .school-name {
                    font-size: 1.8rem;
                }

                .action-buttons {
                    bottom: 15px;
                    right: 15px;
                    flex-direction: column;
                }
            }
        `;
    }

    // Show report card in new window
    showReportCard() {
        const reportHtml = this.generateReportCard();
        
        if (!reportHtml) {
            return;
        }

        const reportWindow = window.open('', '_blank', 'width=1200,height=800');
        
        if (reportWindow) {
            reportWindow.document.write(reportHtml);
            reportWindow.document.close();
            reportWindow.focus();
        } else {
            alert('Please allow pop-ups to view the report card');
        }
    }

    // Export report card as HTML file
    exportReportCard() {
        const reportHtml = this.generateReportCard();
        
        if (!reportHtml) {
            return;
        }

        const blob = new Blob([reportHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Report_Card_${this.currentUser.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        alert('Report card exported successfully! You can open the HTML file in any browser to print or share.');
    }

    // Print report card directly
    printReportCard() {
        const reportHtml = this.generateReportCard();
        
        if (!reportHtml) {
            return;
        }

        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        document.body.appendChild(iframe);

        const iframeDoc = iframe.contentWindow.document;
        iframeDoc.open();
        iframeDoc.write(reportHtml);
        iframeDoc.close();

        iframe.contentWindow.onload = function() {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
            
            setTimeout(() => {
                document.body.removeChild(iframe);
            }, 1000);
        };
    }
}

// Make ReportCardGenerator available globally (no module.exports in browser)
window.ReportCardGenerator = ReportCardGenerator;