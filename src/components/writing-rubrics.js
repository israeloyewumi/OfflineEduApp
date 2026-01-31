// src/components/writing-rubrics.js
// WAEC Rubrics and Validation Rules for Letters and Essays

class WritingRubrics {
    constructor() {
        // WAEC COEM Rubrics for all writing types
        this.rubrics = this.initializeRubrics();
    }

    initializeRubrics() {
        return {
            // FORMAL LETTER RUBRIC
            formal_letter: {
                name: 'Formal Letter',
                totalMarks: 50,
                components: {
                    content: {
                        marks: 10,
                        criteria: [
                            'Relevance to purpose (application, complaint, request, etc.)',
                            'Appropriate formality and tone',
                            'Clear and logical presentation of points',
                            'Adequate development of ideas'
                        ]
                    },
                    organisation: {
                        marks: 10,
                        criteria: [
                            'Correct letter format (addresses, date, salutation, closing)',
                            'Logical paragraphing (intro, body, conclusion)',
                            'Smooth transitions between paragraphs',
                            'Unity and coherence'
                        ]
                    },
                    expression: {
                        marks: 20,
                        criteria: [
                            'Appropriate formal vocabulary',
                            'Varied and correct sentence structures',
                            'No contractions or slang',
                            'Clear and professional tone'
                        ]
                    },
                    mechanical: {
                        marks: 10,
                        criteria: [
                            'Grammar accuracy',
                            'Correct punctuation',
                            'Spelling accuracy',
                            'Proper capitalization'
                        ],
                        penalty: 0.5 // marks deducted per error
                    }
                },
                format: {
                    required: ['senderAddress', 'date', 'receiverAddress', 'salutation', 'subject', 'body', 'closing', 'signature'],
                    salutations: ['Dear Sir', 'Dear Madam', 'Dear Sir/Madam', 'Dear Mr.', 'Dear Mrs.', 'Dear Dr.'],
                    closings: ['Yours faithfully', 'Yours sincerely', 'Respectfully yours']
                }
            },

            // INFORMAL LETTER RUBRIC
            informal_letter: {
                name: 'Informal Letter',
                totalMarks: 50,
                components: {
                    content: {
                        marks: 10,
                        criteria: [
                            'Personal and engaging content',
                            'Appropriate informal tone',
                            'Relevant details and anecdotes',
                            'Natural expression of thoughts/feelings'
                        ]
                    },
                    organisation: {
                        marks: 10,
                        criteria: [
                            'Letter format (address, date, greeting, closing)',
                            'Logical flow of ideas',
                            'Appropriate paragraphing',
                            'Coherent structure'
                        ]
                    },
                    expression: {
                        marks: 20,
                        criteria: [
                            'Conversational and friendly tone',
                            'Natural language use',
                            'Appropriate colloquialisms (if suitable)',
                            'Varied sentence structures'
                        ]
                    },
                    mechanical: {
                        marks: 10,
                        criteria: [
                            'Grammar (more lenient than formal)',
                            'Punctuation',
                            'Spelling',
                            'Basic conventions'
                        ],
                        penalty: 0.5
                    }
                },
                format: {
                    required: ['senderAddress', 'date', 'salutation', 'body', 'closing', 'signature'],
                    salutations: ['Dear', 'Hi', 'Hello'],
                    closings: ['Yours lovingly', 'Best wishes', 'Your friend', 'Love', 'Take care']
                }
            },

            // NARRATIVE ESSAY RUBRIC
            narrative_essay: {
                name: 'Narrative Essay',
                totalMarks: 50,
                components: {
                    content: {
                        marks: 10,
                        criteria: [
                            'Clear plot with beginning, middle, end',
                            'Well-developed characters',
                            'Engaging and relevant story',
                            'Originality and creativity'
                        ]
                    },
                    organisation: {
                        marks: 10,
                        criteria: [
                            'Chronological or logical sequence',
                            'Clear introduction and conclusion',
                            'Effective paragraphing',
                            'Smooth transitions'
                        ]
                    },
                    expression: {
                        marks: 20,
                        criteria: [
                            'Vivid descriptive language',
                            'Effective dialogue (if present)',
                            'Show, don\'t tell technique',
                            'Varied sentence structures',
                            'Appropriate tone and mood'
                        ]
                    },
                    mechanical: {
                        marks: 10,
                        criteria: [
                            'Grammar accuracy',
                            'Correct dialogue punctuation',
                            'Spelling',
                            'Consistent tense'
                        ],
                        penalty: 0.5
                    }
                },
                elements: {
                    required: ['plot', 'characters', 'setting', 'conflict', 'resolution'],
                    recommended: ['dialogue', 'descriptive language', 'sensory details']
                }
            },

            // DESCRIPTIVE ESSAY RUBRIC
            descriptive_essay: {
                name: 'Descriptive Essay',
                totalMarks: 50,
                components: {
                    content: {
                        marks: 10,
                        criteria: [
                            'Clear subject for description',
                            'Rich sensory details',
                            'Relevant and focused description',
                            'Depth and completeness'
                        ]
                    },
                    organisation: {
                        marks: 10,
                        criteria: [
                            'Logical organization (spatial/thematic)',
                            'Clear structure',
                            'Effective introduction and conclusion',
                            'Coherent flow'
                        ]
                    },
                    expression: {
                        marks: 20,
                        criteria: [
                            'Rich and varied vocabulary',
                            'Effective use of figurative language',
                            'Sensory imagery (sight, sound, smell, taste, touch)',
                            'Vivid and precise descriptions',
                            'Appropriate tone'
                        ]
                    },
                    mechanical: {
                        marks: 10,
                        criteria: [
                            'Grammar accuracy',
                            'Punctuation',
                            'Spelling',
                            'Consistent style'
                        ],
                        penalty: 0.5
                    }
                },
                elements: {
                    required: ['sensory details', 'imagery', 'specific descriptions'],
                    recommended: ['figurative language', 'metaphors', 'similes', 'personification']
                }
            },

            // EXPOSITORY ESSAY RUBRIC
            expository_essay: {
                name: 'Expository Essay',
                totalMarks: 50,
                components: {
                    content: {
                        marks: 10,
                        criteria: [
                            'Clear thesis/main idea',
                            'Relevant facts and examples',
                            'Adequate explanation',
                            'Logical development of ideas'
                        ]
                    },
                    organisation: {
                        marks: 10,
                        criteria: [
                            'Logical structure (cause-effect, compare-contrast, etc.)',
                            'Clear introduction with thesis',
                            'Well-developed body paragraphs',
                            'Strong conclusion'
                        ]
                    },
                    expression: {
                        marks: 20,
                        criteria: [
                            'Clear and precise vocabulary',
                            'Objective and informative tone',
                            'Effective use of transitions',
                            'Varied sentence structures',
                            'Formal academic style'
                        ]
                    },
                    mechanical: {
                        marks: 10,
                        criteria: [
                            'Grammar accuracy',
                            'Punctuation',
                            'Spelling',
                            'Consistent formal style'
                        ],
                        penalty: 0.5
                    }
                },
                elements: {
                    required: ['thesis', 'supporting evidence', 'logical reasoning'],
                    recommended: ['transitions', 'examples', 'clear explanations']
                }
            }
        };
    }

    // Get rubric for specific writing type
    getRubric(writingType) {
        return this.rubrics[writingType] || this.rubrics.narrative_essay;
    }

    // Validate writing format
    validateFormat(text, writingType) {
        const rubric = this.getRubric(writingType);
        const validationResults = {
            valid: true,
            errors: [],
            warnings: [],
            score: 100
        };

        if (writingType === 'formal_letter') {
            this.validateFormalLetter(text, validationResults);
        } else if (writingType === 'informal_letter') {
            this.validateInformalLetter(text, validationResults);
        } else {
            this.validateEssay(text, writingType, validationResults);
        }

        return validationResults;
    }

    // Validate formal letter format
    validateFormalLetter(text, results) {
        const textLower = text.toLowerCase();

        // Check for sender's address (usually contains numbers)
        if (!/\d+/.test(text.substring(0, 200))) {
            results.warnings.push('Sender\'s address may be missing or incomplete');
            results.score -= 5;
        }

        // Check for date
        const datePatterns = [
            /\d{1,2}(?:st|nd|rd|th)?\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)/i,
            /\d{1,2}\/\d{1,2}\/\d{2,4}/,
            /\d{4}-\d{2}-\d{2}/
        ];
        const hasDate = datePatterns.some(pattern => pattern.test(text));
        if (!hasDate) {
            results.warnings.push('Date may be missing');
            results.score -= 5;
        }

        // Check for salutation
        if (!/dear\s+(sir|madam|mr|mrs|dr|ms)/i.test(text)) {
            results.errors.push('Formal salutation (Dear Sir/Madam) is missing');
            results.score -= 10;
            results.valid = false;
        }

        // Check for subject line
        if (!/(?:subject|re):/i.test(text)) {
            results.warnings.push('Subject line is recommended for formal letters');
            results.score -= 3;
        }

        // Check for formal closing
        const formalClosings = ['yours faithfully', 'yours sincerely', 'respectfully'];
        const hasClosing = formalClosings.some(closing => textLower.includes(closing));
        if (!hasClosing) {
            results.errors.push('Formal closing (Yours faithfully/sincerely) is missing');
            results.score -= 10;
            results.valid = false;
        }

        // Check for contractions (should not be in formal letters)
        const contractions = text.match(/\b(can't|won't|don't|i'm|you're|it's|hasn't|haven't)\b/gi);
        if (contractions && contractions.length > 0) {
            results.warnings.push(`Avoid contractions in formal letters (found: ${contractions.join(', ')})`);
            results.score -= 5;
        }
    }

    // Validate informal letter format
    validateInformalLetter(text, results) {
        const textLower = text.toLowerCase();

        // Check for address (more lenient)
        if (!/\d+/.test(text.substring(0, 150))) {
            results.warnings.push('Address may be missing');
            results.score -= 3;
        }

        // Check for greeting
        if (!/(?:dear|hi|hello)\s+\w+/i.test(text)) {
            results.warnings.push('Personal greeting may be missing');
            results.score -= 5;
        }

        // Check for closing
        const informalClosings = ['yours lovingly', 'best wishes', 'your friend', 'love', 'take care', 'cheers'];
        const hasClosing = informalClosings.some(closing => textLower.includes(closing));
        if (!hasClosing) {
            results.warnings.push('Friendly closing is recommended');
            results.score -= 5;
        }

        // Informal letters are more flexible, so mostly warnings
    }

    // Validate essay format
    validateEssay(text, writingType, results) {
        const paragraphs = text.split(/\n\n+|\n\s*\n/).filter(p => p.trim());

        // Check for minimum paragraphs
        if (paragraphs.length < 3) {
            results.warnings.push('Essays should have at least 3 paragraphs (introduction, body, conclusion)');
            results.score -= 10;
        }

        // Check for introduction
        const firstPara = paragraphs[0] || '';
        if (firstPara.length < 50) {
            results.warnings.push('Introduction seems too short');
            results.score -= 5;
        }

        // Check for conclusion
        if (paragraphs.length > 0) {
            const lastPara = paragraphs[paragraphs.length - 1] || '';
            const conclusionWords = ['conclusion', 'finally', 'in summary', 'to conclude', 'in conclusion'];
            const hasConclusion = conclusionWords.some(word => lastPara.toLowerCase().includes(word));
            
            if (!hasConclusion && lastPara.length < 100) {
                results.warnings.push('Conclusion could be more developed');
                results.score -= 5;
            }
        }

        // Type-specific validation
        if (writingType === 'narrative_essay') {
            this.validateNarrative(text, results);
        } else if (writingType === 'descriptive_essay') {
            this.validateDescriptive(text, results);
        } else if (writingType === 'expository_essay') {
            this.validateExpository(text, results);
        }
    }

    // Validate narrative essay elements
    validateNarrative(text, results) {
        // Check for dialogue
        const hasDialogue = /"[^"]+"|'[^']+'/.test(text);
        if (!hasDialogue) {
            results.warnings.push('Consider adding dialogue to bring your story to life');
            results.score -= 3;
        }

        // Check for descriptive elements
        const descriptiveWords = ['suddenly', 'slowly', 'quietly', 'quickly', 'carefully'];
        const hasDescription = descriptiveWords.some(word => text.toLowerCase().includes(word));
        if (!hasDescription) {
            results.warnings.push('Add more descriptive words to enhance your narrative');
            results.score -= 2;
        }
    }

    // Validate descriptive essay elements
    validateDescriptive(text, results) {
        const textLower = text.toLowerCase();

        // Check for sensory words
        const sensoryWords = {
            sight: ['bright', 'dark', 'colorful', 'vivid', 'dim', 'sparkling'],
            sound: ['loud', 'quiet', 'noisy', 'silent', 'echoing', 'whisper'],
            smell: ['fragrant', 'pungent', 'fresh', 'musty', 'aromatic'],
            touch: ['soft', 'rough', 'smooth', 'silky', 'coarse'],
            taste: ['sweet', 'bitter', 'sour', 'savory', 'delicious']
        };

        let sensoryCount = 0;
        Object.values(sensoryWords).forEach(words => {
            words.forEach(word => {
                if (textLower.includes(word)) sensoryCount++;
            });
        });

        if (sensoryCount < 3) {
            results.warnings.push('Use more sensory details (sight, sound, smell, touch, taste)');
            results.score -= 5;
        }

        // Check for figurative language
        const hasFigurative = /like\s+(?:a|an)|as\s+\w+\s+as/i.test(text);
        if (!hasFigurative) {
            results.warnings.push('Consider using similes or metaphors to enhance descriptions');
            results.score -= 3;
        }
    }

    // Validate expository essay elements
    validateExpository(text, results) {
        const textLower = text.toLowerCase();

        // Check for transition words
        const transitions = ['however', 'moreover', 'furthermore', 'therefore', 'consequently', 'in addition', 'for example'];
        const transitionCount = transitions.filter(word => textLower.includes(word)).length;

        if (transitionCount < 2) {
            results.warnings.push('Use more transition words to connect your ideas (however, furthermore, therefore, etc.)');
            results.score -= 5;
        }

        // Check for evidence/examples
        const evidenceWords = ['for example', 'for instance', 'such as', 'according to', 'research shows'];
        const hasEvidence = evidenceWords.some(phrase => textLower.includes(phrase));

        if (!hasEvidence) {
            results.warnings.push('Include examples or evidence to support your explanations');
            results.score -= 5;
        }
    }

    // Get feedback template based on score
    getFeedbackTemplate(percentage) {
        if (percentage >= 85) {
            return {
                grade: 'A',
                level: 'Excellent',
                comment: 'Outstanding work! Your writing demonstrates mastery of the WAEC requirements.',
                icon: '🌟'
            };
        } else if (percentage >= 70) {
            return {
                grade: 'B',
                level: 'Good',
                comment: 'Well done! Your writing is strong with some areas for improvement.',
                icon: '👍'
            };
        } else if (percentage >= 60) {
            return {
                grade: 'C',
                level: 'Average',
                comment: 'Satisfactory work. Focus on improving specific areas mentioned.',
                icon: '📝'
            };
        } else if (percentage >= 50) {
            return {
                grade: 'D',
                level: 'Fair',
                comment: 'Your writing needs improvement. Review the rubric carefully.',
                icon: '📚'
            };
        } else if (percentage >= 40) {
            return {
                grade: 'E',
                level: 'Poor',
                comment: 'Significant improvement needed. Practice more and review guidelines.',
                icon: '⚠️'
            };
        } else {
            return {
                grade: 'F',
                level: 'Fail',
                comment: 'Your writing does not meet minimum requirements. Please seek help.',
                icon: '❌'
            };
        }
    }

    // Generate scoring breakdown display
    generateScoreBreakdown(breakdown) {
        return `
            <div class="coem-breakdown">
                <h6>WAEC COEM Breakdown:</h6>
                <div class="coem-scores">
                    <div class="coem-item">
                        <span class="coem-label">C - Content:</span>
                        <span class="coem-score">${breakdown.content}/10</span>
                    </div>
                    <div class="coem-item">
                        <span class="coem-label">O - Organisation:</span>
                        <span class="coem-score">${breakdown.organisation}/10</span>
                    </div>
                    <div class="coem-item">
                        <span class="coem-label">E - Expression:</span>
                        <span class="coem-score">${breakdown.expression}/20</span>
                    </div>
                    <div class="coem-item">
                        <span class="coem-label">M - Mechanical:</span>
                        <span class="coem-score">${breakdown.mechanical}/10</span>
                    </div>
                </div>
            </div>
        `;
    }

    // WAEC grading scale
    getGradingScale() {
        return [
            { grade: 'A', range: '75-100%', description: 'Excellent' },
            { grade: 'B', range: '70-74%', description: 'Very Good' },
            { grade: 'C', range: '60-69%', description: 'Good' },
            { grade: 'D', range: '50-59%', description: 'Credit' },
            { grade: 'E', range: '40-49%', description: 'Pass' },
            { grade: 'F', range: '0-39%', description: 'Fail' }
        ];
    }
}

// Make WritingRubrics globally available
window.WritingRubrics = WritingRubrics;