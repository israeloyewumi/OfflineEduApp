// Utility Helper Functions - COMPLETE VERSION WITH WRITING TASKS
// Now includes Objective, Theory, AND Writing Task grading
// WITH AUTOMATIC KEYWORD EXTRACTION

// Make Utils globally available
window.Utils = class Utils {
    // Generate unique ID
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Format date
    static formatDate(date) {
        return new Date(date).toLocaleDateString();
    }

    // Export data to JSON file
    static exportToJSON(data, filename) {
        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = filename + '.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }

    // ==================== AUTO KEYWORD EXTRACTION ====================
    
    /**
     * Extracts CAPITALIZED keywords from acceptable answers
     * This replaces the manual keyword entry process
     * 
     * @param {Array<string>} answers - Array of acceptable answers
     * @returns {Array<string>} - Array of extracted keywords
     */
    static extractKeywordsFromAnswers(answers) {
        if (!answers || answers.length === 0) return [];
        
        const keywords = new Set();
        
        answers.forEach(answer => {
            // Find all CAPITALIZED words/phrases
            // Match sequences of 2+ capital letters, or capitalized words
            const capitalizedPatterns = [
                // All caps words (2+ letters): PHOTOSYNTHESIS, DNA, ATP
                /\b[A-Z]{2,}\b/g,
                // Multiple consecutive capitalized words: Light Energy, Chemical Energy
                /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\b/g,
                // Single capitalized words that are significant (3+ letters)
                /\b([A-Z][a-z]{2,})\b/g
            ];
            
            capitalizedPatterns.forEach(pattern => {
                const matches = answer.match(pattern);
                if (matches) {
                    matches.forEach(match => {
                        // Clean up the keyword
                        const cleaned = match.trim();
                        
                        // Skip common words that are often capitalized at start of sentence
                        const skipWords = ['The', 'This', 'That', 'These', 'Those', 'When', 'Where', 
                                          'Which', 'What', 'Who', 'How', 'Why', 'Because', 'Since',
                                          'Although', 'However', 'Therefore', 'Moreover', 'Furthermore',
                                          'Additionally', 'Consequently', 'Nevertheless', 'Meanwhile'];
                        
                        if (!skipWords.includes(cleaned) && cleaned.length >= 2) {
                            keywords.add(cleaned);
                        }
                    });
                }
            });
            
            // Also extract phrases wrapped in quotes or special markers if present
            const quotedMatches = answer.match(/"([^"]+)"|'([^']+)'/g);
            if (quotedMatches) {
                quotedMatches.forEach(quoted => {
                    const clean = quoted.replace(/['"]/g, '').trim();
                    if (clean.length >= 3) {
                        keywords.add(clean);
                    }
                });
            }
        });
        
        // Convert Set to Array and sort alphabetically
        return Array.from(keywords).sort();
    }

    // Validate question
    static validateQuestion(question) {
        if (!question.text || question.text.trim() === '') {
            return { valid: false, message: 'Question text is required' };
        }
        
        if (question.type === 'objective') {
            if (!question.options || question.options.length < 2) {
                return { valid: false, message: 'Objective questions need at least 2 options' };
            }
            
            if (!question.correctAnswer) {
                return { valid: false, message: 'Please select the correct answer' };
            }
        }
        
        if (question.type === 'writing') {
            if (!question.writingType) {
                return { valid: false, message: 'Writing type is required for writing tasks' };
            }
            
            if (!question.wordCount || !question.wordCount.min || !question.wordCount.max) {
                return { valid: false, message: 'Word count requirements are required for writing tasks' };
            }
        }
        
        return { valid: true };
    }

    // Parse objective questions from pasted text
    static parseObjectiveQuestions(text) {
        const questions = [];
        const lines = text.split('\n').filter(line => line.trim());
        
        let currentQuestion = null;
        let questionNumber = 1;
        
        for (let line of lines) {
            line = line.trim();
            
            if (/^\d+[\.\)]\s/.test(line) || /^Q\d+[\.\)]/i.test(line) || /^Question\s+\d+/i.test(line)) {
                if (currentQuestion && currentQuestion.text) {
                    questions.push(currentQuestion);
                }
                
                currentQuestion = {
                    id: Utils.generateId(),
                    number: questionNumber++,
                    type: 'objective',
                    text: line.replace(/^\d+[\.\)]\s*|^Q\d+[\.\)]\s*|^Question\s+\d+[\.\:\)]\s*/i, ''),
                    options: [],
                    correctAnswer: null,
                    marks: 1
                };
            }
            else if (/^[A-Ea-e][\.\)]\s/.test(line) && currentQuestion) {
                const optionLetter = line.charAt(0).toUpperCase();
                const optionText = line.substring(2).trim();
                
                const isCorrect = /\*|\(correct\)|\(answer\)/i.test(optionText);
                const cleanText = optionText.replace(/\*|\(correct\)|\(answer\)/gi, '').trim();
                
                currentQuestion.options.push({
                    label: optionLetter,
                    text: cleanText
                });
                
                if (isCorrect) {
                    currentQuestion.correctAnswer = optionLetter;
                }
            }
            else if (currentQuestion && !currentQuestion.options.length) {
                currentQuestion.text += ' ' + line;
            }
        }
        
        if (currentQuestion && currentQuestion.text) {
            questions.push(currentQuestion);
        }
        
        return questions;
    }

    // Parse theory questions from pasted text
    static parseTheoryQuestions(text) {
        const questions = [];
        const lines = text.split('\n').filter(line => line.trim());
        
        let questionNumber = 1;
        
        for (let line of lines) {
            line = line.trim();
            if (!line) continue;
            
            let marks = 5;
            const marksMatch = line.match(/\((\d+)\s*(?:marks?|pts?|points?)\)/i);
            if (marksMatch) {
                marks = parseInt(marksMatch[1]);
                line = line.replace(marksMatch[0], '').trim();
            }
            
            const questionText = line.replace(/^\d+[\.\)]\s*|^Q\d+[\.\)]\s*|^Question\s+\d+[\.\:\)]\s*/i, '');
            
            if (questionText) {
                questions.push({
                    id: Utils.generateId(),
                    number: questionNumber++,
                    type: 'theory',
                    text: questionText,
                    marks: marks,
                    expectedLength: 'medium',
                    sampleAnswer: '',
                    markingScheme: {
                        acceptableAnswers: [],
                        keywords: [],
                        fullMarksThreshold: 80,
                        keywordWeight: 30
                    }
                });
            }
        }
        
        return questions;
    }

    // ==================== WRITING TASK SUPPORT FUNCTIONS ====================
    
    /**
     * Count words in text (for writing tasks)
     */
    static countWords(text) {
        if (!text || text.trim().length === 0) return 0;
        return text.trim().split(/\s+/).filter(word => word.length > 0).length;
    }

    /**
     * Count sentences in text
     */
    static countSentences(text) {
        if (!text || text.trim().length === 0) return 0;
        const sentences = text.match(/[^.!?]+[.!?]+/g);
        return sentences ? sentences.length : 0;
    }

    /**
     * Count paragraphs in text
     */
    static countParagraphs(text) {
        if (!text || text.trim().length === 0) return 0;
        const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
        return paragraphs.length;
    }

    /**
     * Analyze paragraph structure for writing tasks
     */
    static analyzeParagraphStructure(text) {
        if (!text) return { score: 0, feedback: [] };
        
        const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
        const feedback = [];
        let score = 10;
        
        if (paragraphs.length === 0) {
            feedback.push('No clear paragraph structure. Break your text into paragraphs.');
            score = 2;
        } else if (paragraphs.length === 1) {
            feedback.push('Consider breaking your text into multiple paragraphs for better organization.');
            score = 5;
        } else if (paragraphs.length >= 3 && paragraphs.length <= 7) {
            feedback.push('Good paragraph structure.');
            score = 10;
        } else if (paragraphs.length > 7) {
            feedback.push('You have many paragraphs. Consider combining related ideas.');
            score = 8;
        }
        
        // Check paragraph lengths
        paragraphs.forEach((para, idx) => {
            const wordCount = this.countWords(para);
            if (wordCount < 20) {
                feedback.push(`Paragraph ${idx + 1} is very short. Expand your ideas.`);
                score -= 1;
            } else if (wordCount > 150) {
                feedback.push(`Paragraph ${idx + 1} is quite long. Consider splitting it.`);
                score -= 0.5;
            }
        });
        
        return { score: Math.max(0, Math.min(10, score)), feedback };
    }

    /**
     * Check for basic spelling errors (simplified version)
     */
    static countSpellingErrors(text) {
        if (!text) return 0;
        
        let errorCount = 0;
        const words = text.split(/\s+/);
        
        words.forEach(word => {
            // Check for excessive character repetition (like "sooooo")
            if (/(.)\1{3,}/.test(word)) {
                errorCount++;
            }
            
            // Check for excessive punctuation (like "!!!")
            if (/[!?.,]{4,}/.test(word)) {
                errorCount++;
            }
        });
        
        return errorCount;
    }

    /**
     * Analyze grammar (basic checks)
     */
    static analyzeGrammar(text) {
        if (!text) return { issues: 0, suggestions: [] };
        
        let issues = 0;
        const suggestions = [];
        
        // Check for double spaces
        if (/\s{2,}/.test(text)) {
            issues++;
            suggestions.push('Remove extra spaces between words');
        }
        
        // Check for sentences starting with lowercase (after period)
        if (/\.\s+[a-z]/.test(text)) {
            issues++;
            suggestions.push('Capitalize the first letter after a period');
        }
        
        // Check for missing space after punctuation
        if (/[.!?,][a-zA-Z]/.test(text)) {
            issues++;
            suggestions.push('Add space after punctuation marks');
        }
        
        // Check for repeated words
        const repeatedWords = text.match(/\b(\w+)\s+\1\b/gi);
        if (repeatedWords) {
            issues += repeatedWords.length;
            suggestions.push('Remove repeated words');
        }
        
        return { issues, suggestions };
    }

    // ==================== THEORY QUESTION GRADING ====================
    
    /**
     * MAIN GRADING FUNCTION for Theory Questions
     */
    static gradeTheoryAnswer(studentAnswer, markingScheme, totalMarks) {
        if (!studentAnswer || !studentAnswer.trim()) {
            return {
                score: 0,
                percentage: 0,
                feedback: 'No answer provided'
            };
        }

        if (!markingScheme || !markingScheme.acceptableAnswers || markingScheme.acceptableAnswers.length === 0) {
            return {
                score: 0,
                percentage: 0,
                feedback: 'No marking scheme available - manual grading required'
            };
        }

        const normalizedStudentAnswer = this.normalizeText(studentAnswer);
        
        // Calculate similarity with acceptable answers
        const similarityResults = markingScheme.acceptableAnswers.map(acceptableAnswer => {
            const normalizedAcceptableAnswer = this.normalizeText(acceptableAnswer);
            return {
                score: this.calculateEnhancedTextSimilarity(normalizedStudentAnswer, normalizedAcceptableAnswer),
                original: acceptableAnswer
            };
        });

        const bestMatch = similarityResults.reduce((best, current) => 
            current.score > best.score ? current : best
        );
        const bestSimilarity = bestMatch.score;

        // Calculate keyword score
        let keywordScore = 0;
        let matchedKeywords = [];
        if (markingScheme.keywords && markingScheme.keywords.length > 0) {
            const keywordResult = this.calculateEnhancedKeywordScore(
                normalizedStudentAnswer, 
                markingScheme.keywords
            );
            keywordScore = keywordResult.score;
            matchedKeywords = keywordResult.matched;
        }

        // Calculate concept coverage
        const conceptScore = this.calculateConceptCoverage(
            normalizedStudentAnswer,
            markingScheme.acceptableAnswers
        );

        // Calculate weighted final score - ADJUSTED FOR FAIRER GRADING
        const keywordWeight = (markingScheme.keywordWeight || 25) / 100;
        const similarityWeight = 0.40;  // REDUCED from 0.50
        const conceptWeight = 0.60 - keywordWeight;  // INCREASED for more credit

        const combinedScore = (bestSimilarity * similarityWeight) + 
                            (keywordScore * keywordWeight) + 
                            (conceptScore * conceptWeight);
        
        const percentage = Math.round(combinedScore * 100);

        // Convert percentage to marks - MORE GENEROUS THRESHOLDS
        const fullMarksThreshold = markingScheme.fullMarksThreshold || 75;
        let score;

        if (percentage >= fullMarksThreshold) {
            score = totalMarks;
        } else if (percentage >= 60) {  // IMPROVED: Lower threshold
            const proportion = (percentage - 60) / (fullMarksThreshold - 60);
            score = Math.ceil((0.80 + (proportion * 0.20)) * totalMarks);
        } else if (percentage >= 45) {  // IMPROVED: Lower threshold
            const proportion = (percentage - 45) / 15;
            score = Math.ceil((0.65 + (proportion * 0.20)) * totalMarks);
        } else if (percentage >= 30) {  // IMPROVED: Lower threshold
            const proportion = (percentage - 30) / 15;
            score = Math.ceil((0.45 + (proportion * 0.20)) * totalMarks);
        } else if (percentage >= 20) {
            const proportion = (percentage - 20) / 10;
            score = Math.ceil((0.30 + (proportion * 0.15)) * totalMarks);
        } else if (percentage >= 10) {
            const proportion = (percentage - 10) / 10;
            score = Math.ceil((0.15 + (proportion * 0.15)) * totalMarks);
        } else {
            score = Math.max(1, Math.ceil(percentage / 100 * totalMarks));
        }

        score = Math.min(score, totalMarks);

        // Generate feedback
        let feedback = this.generateEnhancedFeedback(
            percentage, 
            bestSimilarity, 
            keywordScore,
            conceptScore,
            matchedKeywords,
            markingScheme
        );

        return {
            score: score,
            percentage: percentage,
            similarityScore: Math.round(bestSimilarity * 100),
            keywordScore: Math.round(keywordScore * 100),
            conceptScore: Math.round(conceptScore * 100),
            matchedKeywords: matchedKeywords,
            feedback: feedback
        };
    }

    // ==================== TEXT SIMILARITY ALGORITHMS ====================

    static calculateEnhancedTextSimilarity(text1, text2) {
        const levenshteinScore = this.levenshteinSimilarity(text1, text2);
        const jaroScore = this.jaroWinklerSimilarity(text1, text2);
        const cosineScore = this.cosineSimilarity(text1, text2);
        const ngramScore = this.ngramSimilarity(text1, text2, 2);
        const sequenceScore = this.longestCommonSubsequence(text1, text2);
        
        return (levenshteinScore * 0.15) + 
               (jaroScore * 0.20) + 
               (cosineScore * 0.35) + 
               (ngramScore * 0.15) + 
               (sequenceScore * 0.15);
    }

    static levenshteinSimilarity(s1, s2) {
        const longer = s1.length > s2.length ? s1 : s2;
        const shorter = s1.length > s2.length ? s2 : s1;
        
        if (longer.length === 0) return 1.0;
        
        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }

    static levenshteinDistance(s1, s2) {
        const costs = [];
        for (let i = 0; i <= s1.length; i++) {
            let lastValue = i;
            for (let j = 0; j <= s2.length; j++) {
                if (i === 0) {
                    costs[j] = j;
                } else if (j > 0) {
                    let newValue = costs[j - 1];
                    if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
                        newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
                    }
                    costs[j - 1] = lastValue;
                    lastValue = newValue;
                }
            }
            if (i > 0) costs[s2.length] = lastValue;
        }
        return costs[s2.length];
    }

    static ngramSimilarity(text1, text2, n = 2) {
        const ngrams1 = this.getNgrams(text1, n);
        const ngrams2 = this.getNgrams(text2, n);
        
        if (ngrams1.length === 0 && ngrams2.length === 0) return 1;
        if (ngrams1.length === 0 || ngrams2.length === 0) return 0;
        
        const intersection = ngrams1.filter(ng => ngrams2.includes(ng));
        const union = [...new Set([...ngrams1, ...ngrams2])];
        
        return intersection.length / union.length;
    }

    static getNgrams(text, n) {
        const words = text.split(' ').filter(w => w.length > 0);
        const ngrams = [];
        
        for (let i = 0; i <= words.length - n; i++) {
            ngrams.push(words.slice(i, i + n).join(' '));
        }
        
        return ngrams;
    }

    static calculateConceptCoverage(studentAnswer, acceptableAnswers) {
        if (!acceptableAnswers || acceptableAnswers.length === 0) return 0;
        
        const allConcepts = new Set();
        acceptableAnswers.forEach(answer => {
            const normalized = this.normalizeText(answer);
            const words = normalized.split(' ').filter(w => w.length > 3);
            words.forEach(w => allConcepts.add(w));
        });
        
        if (allConcepts.size === 0) return 0;
        
        const studentWords = new Set(studentAnswer.split(' ').filter(w => w.length > 3));
        let matchedConcepts = 0;
        
        allConcepts.forEach(concept => {
            if (studentWords.has(concept)) {
                matchedConcepts++;
            } else {
                for (let word of studentWords) {
                    if (this.levenshteinSimilarity(word, concept) >= 0.70) {
                        matchedConcepts++;
                        break;
                    }
                }
            }
        });
        
        return matchedConcepts / allConcepts.size;
    }

    static calculateEnhancedKeywordScore(text, keywords) {
        if (!keywords || keywords.length === 0) {
            return { score: 0, matched: [] };
        }

        let matchedKeywords = [];
        let partialMatches = 0;

        keywords.forEach(keyword => {
            const normalizedKeyword = this.normalizeText(keyword);
            const keywordWords = normalizedKeyword.split(' ');
            
            // IMPROVED: Case-insensitive exact match
            if (text.includes(normalizedKeyword)) {
                matchedKeywords.push(keyword);
            } 
            else {
                // Check for partial word matches with MORE LENIENT threshold
                let wordsFound = 0;
                keywordWords.forEach(word => {
                    if (word.length < 3) return;
                    
                    const textWords = text.split(' ');
                    for (let textWord of textWords) {
                        // IMPROVED: More lenient similarity (70% instead of 75%)
                        if (this.levenshteinSimilarity(word, textWord) >= 0.70) {
                            wordsFound++;
                            break;
                        }
                    }
                });
                
                // IMPROVED: More lenient partial match (50% instead of 60%)
                if (keywordWords.length > 0 && wordsFound / keywordWords.length >= 0.50) {
                    // IMPROVED: Give MORE credit for partial matches (0.85 instead of 0.7)
                    partialMatches += 0.85;
                    matchedKeywords.push(keyword + ' (partial)');
                }
            }
        });

        const fullMatches = matchedKeywords.filter(k => !k.includes('(partial)')).length;
        const totalScore = (fullMatches + partialMatches) / keywords.length;

        return {
            score: Math.min(totalScore, 1),
            matched: matchedKeywords
        };
    }

    static normalizeText(text) {
        return text
            .toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .replace(/\b(is|are|was|were|am|be|been|being)\b/g, '')
            .replace(/\b(a|an|the|and|or|but|in|on|at|to|for)\b/g, '')
            .trim();
    }

    static jaroWinklerSimilarity(s1, s2) {
        const jaroScore = this.jaroSimilarity(s1, s2);
        
        let prefixLength = 0;
        for (let i = 0; i < Math.min(4, s1.length, s2.length); i++) {
            if (s1[i] === s2[i]) {
                prefixLength++;
            } else {
                break;
            }
        }

        return jaroScore + (prefixLength * 0.1 * (1 - jaroScore));
    }

    static jaroSimilarity(s1, s2) {
        if (s1.length === 0 || s2.length === 0) return 0;
        if (s1 === s2) return 1;

        const matchWindow = Math.floor(Math.max(s1.length, s2.length) / 2) - 1;
        const s1Matches = new Array(s1.length).fill(false);
        const s2Matches = new Array(s2.length).fill(false);

        let matches = 0;
        let transpositions = 0;

        for (let i = 0; i < s1.length; i++) {
            const start = Math.max(0, i - matchWindow);
            const end = Math.min(i + matchWindow + 1, s2.length);

            for (let j = start; j < end; j++) {
                if (s2Matches[j] || s1[i] !== s2[j]) continue;
                s1Matches[i] = true;
                s2Matches[j] = true;
                matches++;
                break;
            }
        }

        if (matches === 0) return 0;

        let k = 0;
        for (let i = 0; i < s1.length; i++) {
            if (!s1Matches[i]) continue;
            while (!s2Matches[k]) k++;
            if (s1[i] !== s2[k]) transpositions++;
            k++;
        }

        return (matches / s1.length + matches / s2.length + (matches - transpositions / 2) / matches) / 3;
    }

    static cosineSimilarity(text1, text2) {
        const words1 = text1.split(' ').filter(w => w.length > 0);
        const words2 = text2.split(' ').filter(w => w.length > 0);

        const freq1 = {};
        const freq2 = {};

        words1.forEach(word => freq1[word] = (freq1[word] || 0) + 1);
        words2.forEach(word => freq2[word] = (freq2[word] || 0) + 1);

        const uniqueWords = new Set([...Object.keys(freq1), ...Object.keys(freq2)]);

        let dotProduct = 0;
        let magnitude1 = 0;
        let magnitude2 = 0;

        uniqueWords.forEach(word => {
            const f1 = freq1[word] || 0;
            const f2 = freq2[word] || 0;

            dotProduct += f1 * f2;
            magnitude1 += f1 * f1;
            magnitude2 += f2 * f2;
        });

        magnitude1 = Math.sqrt(magnitude1);
        magnitude2 = Math.sqrt(magnitude2);

        if (magnitude1 === 0 || magnitude2 === 0) return 0;

        return dotProduct / (magnitude1 * magnitude2);
    }

    static longestCommonSubsequence(text1, text2) {
        const words1 = text1.split(' ').filter(w => w.length > 0);
        const words2 = text2.split(' ').filter(w => w.length > 0);

        const m = words1.length;
        const n = words2.length;

        const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (words1[i - 1] === words2[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }

        const lcsLength = dp[m][n];
        const maxLength = Math.max(m, n);

        return maxLength === 0 ? 0 : lcsLength / maxLength;
    }

    // ==================== FEEDBACK GENERATION ====================

    static generateEnhancedFeedback(percentage, similarityScore, keywordScore, conceptScore, matchedKeywords, markingScheme) {
        let feedback = [];

        if (percentage >= 85) {
            feedback.push('🌟 Excellent work! Your answer demonstrates a strong understanding of the topic.');
        } else if (percentage >= 70) {
            feedback.push('✅ Good answer! You have covered the main points effectively.');
        } else if (percentage >= 55) {
            feedback.push('👍 Fair answer. You have addressed several key concepts.');
        } else if (percentage >= 40) {
            feedback.push('📚 You\'re on the right track, but there\'s room for improvement.');
        } else if (percentage >= 25) {
            feedback.push('💡 Your answer shows some understanding. Review the material and try to be more comprehensive.');
        } else {
            feedback.push('📖 Your answer needs more detail. Please review the key concepts and try again.');
        }

        if (markingScheme.keywords && markingScheme.keywords.length > 0) {
            const keywordPercentage = Math.round(keywordScore * 100);
            
            if (matchedKeywords.length > 0) {
                feedback.push(`✔ Good use of key terms: ${matchedKeywords.slice(0, 3).join(', ')}.`);
            }
            
            if (keywordPercentage < 50) {
                const missingKeywords = markingScheme.keywords.filter(kw => 
                    !matchedKeywords.some(mk => mk.toLowerCase().includes(kw.toLowerCase()))
                );
                if (missingKeywords.length > 0) {
                    feedback.push(`💡 Consider including: ${missingKeywords.slice(0, 3).join(', ')}.`);
                }
            }
        }

        const conceptPercentage = Math.round(conceptScore * 100);
        if (conceptPercentage >= 70) {
            feedback.push('👏 You covered most of the important concepts.');
        } else if (conceptPercentage < 50) {
            feedback.push('📝 Try to include more key concepts in your answer.');
        }

        const simPercentage = Math.round(similarityScore * 100);
        if (simPercentage >= 80) {
            feedback.push('✨ Your phrasing closely matches the expected answer.');
        } else if (simPercentage < 40) {
            feedback.push('📖 Consider reviewing the marking scheme to understand expected phrasing.');
        }

        return feedback.join(' ');
    }

    // ==================== ASSESSMENT GRADING ====================

    static gradeAssessment(assessment, studentAnswers) {
        let totalScore = 0;
        let maxPossibleScore = 0;
        const gradedQuestions = [];

        assessment.questions.forEach((question, index) => {
            maxPossibleScore += question.marks;
            const studentAnswer = studentAnswers[index];

            if (question.type === 'objective') {
                const isCorrect = studentAnswer === question.correctAnswer;
                const score = isCorrect ? question.marks : 0;
                totalScore += score;

                gradedQuestions.push({
                    ...question,
                    studentAnswer: studentAnswer,
                    isCorrect: isCorrect,
                    score: score
                });
            } else if (question.type === 'theory') {
                const gradingResult = this.gradeTheoryAnswer(
                    studentAnswer,
                    question.markingScheme,
                    question.marks
                );

                totalScore += gradingResult.score;

                gradedQuestions.push({
                    ...question,
                    studentAnswer: studentAnswer,
                    score: gradingResult.score,
                    percentage: gradingResult.percentage,
                    feedback: gradingResult.feedback,
                    ...gradingResult
                });
            } else if (question.type === 'writing') {
                // Writing tasks are graded by WritingGrader class
                // This is just a placeholder - actual grading happens in student.js
                gradedQuestions.push({
                    ...question,
                    studentAnswer: studentAnswer,
                    score: 0, // Will be filled by WritingGrader
                    note: 'Writing task - graded by WAEC COEM system'
                });
            }
        });

        const finalPercentage = maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 100) : 0;
        const grade = this.calculateGrade(finalPercentage);

        return {
            totalScore: totalScore,
            maxPossibleScore: maxPossibleScore,
            percentage: finalPercentage,
            grade: grade,
            gradedQuestions: gradedQuestions
        };
    }

    static calculateGrade(percentage) {
        if (percentage >= 75) return 'A';
        if (percentage >= 70) return 'B';
        if (percentage >= 55) return 'C';
        if (percentage >= 45) return 'D';
        return 'F';
    }

    // ==================== ADDITIONAL UTILITY FUNCTIONS ====================

    /**
     * Format time duration (helper function)
     */
    static formatDuration(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}h ${minutes}m ${secs}s`;
        } else if (minutes > 0) {
            return `${minutes}m ${secs}s`;
        } else {
            return `${secs}s`;
        }
    }

    /**
     * Generate performance report (for student analytics)
     */
    static generatePerformanceReport(submissions) {
        if (!submissions || submissions.length === 0) {
            return {
                totalAssessments: 0,
                averageScore: 0,
                highestScore: 0,
                lowestScore: 0,
                trend: 'no-data',
                grades: {},
                improvement: 0
            };
        }

        const scores = submissions.map(s => (s.score / s.totalMarks) * 100);
        const totalAssessments = submissions.length;
        const averageScore = scores.reduce((a, b) => a + b, 0) / totalAssessments;
        const highestScore = Math.max(...scores);
        const lowestScore = Math.min(...scores);

        // Calculate trend
        let trend = 'stable';
        if (submissions.length >= 3) {
            const recentScores = scores.slice(-3);
            const olderScores = scores.slice(0, -3);
            const recentAvg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
            const olderAvg = olderScores.length > 0 ? 
                olderScores.reduce((a, b) => a + b, 0) / olderScores.length : recentAvg;
            
            if (recentAvg > olderAvg + 5) {
                trend = 'improving';
            } else if (recentAvg < olderAvg - 5) {
                trend = 'declining';
            }
        }

        // Count grades
        const grades = {};
        scores.forEach(score => {
            const grade = this.calculateGrade(score);
            grades[grade] = (grades[grade] || 0) + 1;
        });

        // Calculate improvement
        const improvement = submissions.length >= 2 ? 
            scores[scores.length - 1] - scores[0] : 0;

        return {
            totalAssessments,
            averageScore: Math.round(averageScore),
            highestScore: Math.round(highestScore),
            lowestScore: Math.round(lowestScore),
            trend,
            grades,
            improvement: Math.round(improvement)
        };
    }

    /**
     * Sanitize filename for safe exports
     */
    static sanitizeFilename(filename) {
        return filename
            .replace(/[^a-z0-9_\-\.]/gi, '_')
            .replace(/_{2,}/g, '_')
            .toLowerCase();
    }

    /**
     * Check browser storage availability
     */
    static isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Get storage usage information
     */
    static getStorageUsage() {
        if (!this.isStorageAvailable()) return { used: 0, available: 0 };

        let used = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                used += localStorage[key].length + key.length;
            }
        }

        // LocalStorage typically has 5-10MB limit
        const available = 5 * 1024 * 1024; // Assume 5MB
        return {
            used: used,
            available: available,
            percentage: (used / available) * 100
        };
    }

    /**
     * Validate assessment data structure
     */
    static validateAssessmentData(assessmentData) {
        const errors = [];

        if (!assessmentData.title || assessmentData.title.trim().length === 0) {
            errors.push('Assessment title is required');
        }

        if (!assessmentData.questions || !Array.isArray(assessmentData.questions)) {
            errors.push('Assessment must have a questions array');
        } else if (assessmentData.questions.length === 0) {
            errors.push('Assessment must have at least one question');
        } else {
            assessmentData.questions.forEach((question, index) => {
                if (!question.type) {
                    errors.push(`Question ${index + 1}: type is required`);
                }
                if (!question.text || question.text.trim().length === 0) {
                    errors.push(`Question ${index + 1}: question text is required`);
                }
                if (question.marks === undefined || question.marks <= 0) {
                    errors.push(`Question ${index + 1}: marks must be greater than 0`);
                }

                // Type-specific validation
                if (question.type === 'objective') {
                    if (!question.options || question.options.length < 2) {
                        errors.push(`Question ${index + 1}: must have at least 2 options`);
                    }
                    if (!question.correctAnswer) {
                        errors.push(`Question ${index + 1}: must have a correct answer`);
                    }
                } else if (question.type === 'writing') {
                    if (!question.writingType) {
                        errors.push(`Question ${index + 1}: writing type is required`);
                    }
                    if (!question.wordCount) {
                        errors.push(`Question ${index + 1}: word count requirements are required`);
                    }
                }
            });
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Deep clone object (for copying data without reference)
     */
    static deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    /**
     * Shuffle array (for randomizing questions/options)
     */
    static shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    /**
     * Import assessment from JSON file
     */
    static importFromJson(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    resolve(data);
                } catch (error) {
                    reject(new Error('Invalid JSON file'));
                }
            };
            reader.onerror = () => reject(new Error('Error reading file'));
            reader.readAsText(file);
        });
    }

    /**
     * Check if date is within range
     */
    static isDateInRange(date, startDate, endDate) {
        const checkDate = new Date(date);
        const start = new Date(startDate);
        const end = new Date(endDate);
        return checkDate >= start && checkDate <= end;
    }

    /**
     * Escape HTML to prevent XSS attacks
     */
    static escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Validate email format
     */
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Calculate text similarity (Jaccard similarity - simpler version)
     */
    static calculateSimilarity(text1, text2) {
        if (!text1 || !text2) return 0;
        
        const normalize = (text) => {
            return text.toLowerCase()
                .replace(/[^\w\s]/g, ' ')
                .split(/\s+/)
                .filter(word => word.length > 2);
        };

        const words1 = new Set(normalize(text1));
        const words2 = new Set(normalize(text2));

        if (words1.size === 0 || words2.size === 0) return 0;

        const intersection = new Set([...words1].filter(word => words2.has(word)));
        const union = new Set([...words1, ...words2]);

        return (intersection.size / union.size) * 100;
    }

    /**
     * Extract keywords from text (for analysis)
     */
    static extractKeywords(text, minLength = 3) {
        if (!text) return [];
        
        const commonWords = new Set([
            'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
            'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through',
            'during', 'before', 'after', 'above', 'below', 'between',
            'under', 'again', 'further', 'then', 'once', 'here', 'there',
            'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both',
            'few', 'more', 'most', 'other', 'some', 'such', 'only', 'own',
            'same', 'than', 'too', 'very', 'can', 'will', 'just', 'should',
            'now', 'also', 'may', 'must', 'shall', 'could', 'would', 'might',
            'this', 'that', 'these', 'those', 'what', 'which', 'who', 'whom',
            'whose', 'are', 'was', 'were', 'been', 'being', 'have', 'has',
            'had', 'having', 'does', 'did', 'doing', 'would', 'could', 'should',
            'its', 'his', 'her', 'their', 'our', 'your', 'myself', 'yourself',
            'himself', 'herself', 'itself', 'ourselves', 'yourselves', 'themselves'
        ]);

        return text.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length >= minLength && !commonWords.has(word))
            .reduce((acc, word) => {
                acc[word] = (acc[word] || 0) + 1;
                return acc;
            }, {});
    }
};