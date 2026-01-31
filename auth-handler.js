// auth-handler.js - FOR MAIN PROCESS ONLY
// Save this in your project root (same directory as main.js)

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { app } = require('electron');

class AuthHandler {
    constructor() {
        // Use userData directory (writable location)
        const userDataPath = app.getPath('userData');
        const dataDir = path.join(userDataPath, 'data');
        
        // Create data directory if it doesn't exist
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        
        this.usersFile = path.join(dataDir, 'users.json');
        this.studentProfileFile = path.join(dataDir, 'student-profile.json');
        this.assessmentsDir = path.join(dataDir, 'assessments');
        this.submissionsDir = path.join(dataDir, 'submissions');
        this.currentUser = null;
        
        // Create directories
        if (!fs.existsSync(this.assessmentsDir)) {
            fs.mkdirSync(this.assessmentsDir, { recursive: true });
        }
        if (!fs.existsSync(this.submissionsDir)) {
            fs.mkdirSync(this.submissionsDir, { recursive: true });
        }
        
        this.initializeUsersFile();
    }

    initializeUsersFile() {
        if (!fs.existsSync(this.usersFile)) {
            const defaultData = { users: [], version: '1.0.0' };
            fs.writeFileSync(this.usersFile, JSON.stringify(defaultData, null, 2), { mode: 0o600 });
        }
    }

    hashPassword(password) {
        const salt = crypto.randomBytes(16).toString('hex');
        const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
        return `${salt}:${hash}`;
    }

    verifyPassword(password, hash) {
        try {
            const [salt, originalHash] = hash.split(':');
            const hashToCheck = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
            return hashToCheck === originalHash;
        } catch (error) {
            console.error('Error verifying password:', error);
            return false;
        }
    }

    sanitizeInput(input) {
        if (typeof input !== 'string') return '';
        return input.trim().substring(0, 255).replace(/[<>{}[\]]/g, '');
    }

    loadUsers() {
        try {
            const data = fs.readFileSync(this.usersFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error loading users:', error);
            return { users: [], version: '1.0.0' };
        }
    }

    saveUsers(userData) {
        try {
            fs.writeFileSync(this.usersFile, JSON.stringify(userData, null, 2), { mode: 0o600 });
            return true;
        } catch (error) {
            console.error('Error saving users:', error);
            return false;
        }
    }

    authenticate(username, password, role) {
        if (!username || !password || !role) {
            return { success: false, message: 'Missing required fields' };
        }

        const sanitizedUsername = this.sanitizeInput(username);
        const sanitizedPassword = this.sanitizeInput(password);
        const sanitizedRole = this.sanitizeInput(role);

        if (!['student', 'teacher', 'admin'].includes(sanitizedRole)) {
            return { success: false, message: 'Invalid role' };
        }

        const userData = this.loadUsers();
        const user = userData.users.find(u => 
            u.username === sanitizedUsername && 
            u.role === sanitizedRole
        );

        if (user && this.verifyPassword(sanitizedPassword, user.password)) {
            this.currentUser = {
                id: user.id,
                username: user.username,
                role: user.role,
                name: user.name,
                loginTime: new Date().toISOString()
            };
            return { success: true, user: this.currentUser };
        }
        
        return { success: false, message: 'Invalid credentials' };
    }

    register(username, password, role, name) {
        if (!username || !password || !role || !name) {
            return { success: false, message: 'Missing required fields' };
        }

        const sanitizedUsername = this.sanitizeInput(username);
        const sanitizedPassword = this.sanitizeInput(password);
        const sanitizedRole = this.sanitizeInput(role);
        const sanitizedName = this.sanitizeInput(name);

        if (sanitizedUsername.length < 3 || sanitizedUsername.length > 50) {
            return { success: false, message: 'Username must be between 3 and 50 characters' };
        }

        if (sanitizedPassword.length < 6) {
            return { success: false, message: 'Password must be at least 6 characters' };
        }

        if (!['student', 'teacher', 'admin'].includes(sanitizedRole)) {
            return { success: false, message: 'Invalid role' };
        }

        const userData = this.loadUsers();
        
        const existingUser = userData.users.find(u => u.username === sanitizedUsername);
        if (existingUser) {
            return { success: false, message: 'Username already exists' };
        }

        const newUser = {
            id: crypto.randomBytes(8).toString('hex'),
            username: sanitizedUsername,
            password: this.hashPassword(sanitizedPassword),
            role: sanitizedRole,
            name: sanitizedName,
            created: new Date().toISOString().split('T')[0],
            lastLogin: null
        };

        userData.users.push(newUser);
        
        if (this.saveUsers(userData)) {
            return { success: true, message: 'User registered successfully' };
        } else {
            return { success: false, message: 'Error saving user data' };
        }
    }

    getCurrentUser() {
        return this.currentUser;
    }

    logout() {
        this.currentUser = null;
    }

    isFirstTimeSetup() {
        return !fs.existsSync(this.studentProfileFile);
    }

    createStudentProfile(fullName, password, grade) {
        if (!fullName || !password) {
            return { success: false, message: 'Missing required fields' };
        }

        const sanitizedFullName = this.sanitizeInput(fullName);
        const sanitizedPassword = this.sanitizeInput(password);
        const sanitizedGrade = grade ? this.sanitizeInput(grade) : 'Not Specified';

        if (sanitizedPassword.length < 6) {
            return { success: false, message: 'Password must be at least 6 characters' };
        }

        try {
            const profile = {
                id: 'STUDENT_' + crypto.randomBytes(8).toString('hex'),
                username: 'student',
                password: this.hashPassword(sanitizedPassword),
                fullName: sanitizedFullName,
                grade: sanitizedGrade,
                role: 'student',
                createdAt: new Date().toISOString()
            };
            
            fs.writeFileSync(this.studentProfileFile, JSON.stringify(profile, null, 2), { mode: 0o600 });
            return { success: true, profile: profile };
        } catch (error) {
            console.error('Error creating student profile:', error);
            return { success: false, message: 'Failed to create profile' };
        }
    }

    loadStudentProfile() {
        try {
            const data = fs.readFileSync(this.studentProfileFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            return null;
        }
    }

    authenticateStudent(password) {
        if (!password) {
            return { success: false, message: 'Password required' };
        }

        const sanitizedPassword = this.sanitizeInput(password);
        const profile = this.loadStudentProfile();
        
        if (profile && this.verifyPassword(sanitizedPassword, profile.password)) {
            this.currentUser = {
                id: profile.id,
                username: profile.username,
                name: profile.fullName,
                grade: profile.grade || 'Not Specified',
                role: 'student',
                loginTime: new Date().toISOString()
            };
            return { success: true, user: this.currentUser };
        }
        
        return { success: false, message: 'Incorrect password' };
    }

    // Assessment operations
    saveAssessment(assessmentData) {
        try {
            const assessmentId = assessmentData.id || crypto.randomBytes(8).toString('hex');
            const filePath = path.join(this.assessmentsDir, `${assessmentId}.json`);
            
            const dataToSave = {
                ...assessmentData,
                id: assessmentId,
                savedAt: new Date().toISOString()
            };
            
            fs.writeFileSync(filePath, JSON.stringify(dataToSave, null, 2));
            return { success: true, assessmentId };
        } catch (error) {
            console.error('Error saving assessment:', error);
            return { success: false, message: error.message };
        }
    }

    loadAssessments() {
        try {
            const files = fs.readdirSync(this.assessmentsDir);
            const assessments = files
                .filter(file => file.endsWith('.json'))
                .map(file => {
                    try {
                        const content = fs.readFileSync(path.join(this.assessmentsDir, file), 'utf8');
                        return JSON.parse(content);
                    } catch (err) {
                        console.error(`Error loading ${file}:`, err);
                        return null;
                    }
                })
                .filter(a => a !== null);
            
            return { success: true, assessments };
        } catch (error) {
            console.error('Error loading assessments:', error);
            return { success: false, message: error.message, assessments: [] };
        }
    }

    deleteAssessment(assessmentId) {
        try {
            const filePath = path.join(this.assessmentsDir, `${assessmentId}.json`);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                return { success: true };
            }
            return { success: false, message: 'Assessment not found' };
        } catch (error) {
            console.error('Error deleting assessment:', error);
            return { success: false, message: error.message };
        }
    }

    submitAssessment(assessmentId, answers) {
        try {
            const submissionId = crypto.randomBytes(8).toString('hex');
            const submission = {
                id: submissionId,
                assessmentId,
                userId: this.currentUser?.id,
                userName: this.currentUser?.name,
                answers,
                submittedAt: new Date().toISOString()
            };
            
            const filePath = path.join(this.submissionsDir, `${submissionId}.json`);
            fs.writeFileSync(filePath, JSON.stringify(submission, null, 2));
            
            return { success: true, submissionId, submission };
        } catch (error) {
            console.error('Error submitting assessment:', error);
            return { success: false, message: error.message };
        }
    }

    loadSubmissions() {
        try {
            const files = fs.readdirSync(this.submissionsDir);
            const submissions = files
                .filter(file => file.endsWith('.json'))
                .map(file => {
                    try {
                        const content = fs.readFileSync(path.join(this.submissionsDir, file), 'utf8');
                        return JSON.parse(content);
                    } catch (err) {
                        return null;
                    }
                })
                .filter(s => s !== null);
            
            return { success: true, submissions };
        } catch (error) {
            console.error('Error loading submissions:', error);
            return { success: false, message: error.message, submissions: [] };
        }
    }

    // ============================================
    // 🆕 NEW METHODS FOR PERMANENT SUBMISSION STORAGE
    // ============================================

    /**
     * Save a student's completed assessment submission to file system
     * This ensures submissions are never lost (unlike localStorage)
     */
    saveSubmission(submissionData) {
        try {
            const submissionId = submissionData.id || crypto.randomBytes(8).toString('hex');
            const filePath = path.join(this.submissionsDir, `${submissionId}.json`);
            
            const dataToSave = {
                ...submissionData,
                id: submissionId,
                savedAt: new Date().toISOString(),
                version: '1.0.0' // For future compatibility
            };
            
            fs.writeFileSync(filePath, JSON.stringify(dataToSave, null, 2));
            console.log(`✅ Submission saved: ${submissionId} for user ${submissionData.userId || 'unknown'}`);
            
            return { success: true, submissionId };
        } catch (error) {
            console.error('❌ Error saving submission:', error);
            return { success: false, message: error.message };
        }
    }

    /**
     * Load all submissions for a specific student
     * This replaces localStorage-based submission loading
     */
    getStudentSubmissions(studentId) {
        try {
            if (!studentId) {
                console.warn('⚠️ No studentId provided to getStudentSubmissions');
                return { success: false, message: 'Student ID required', submissions: [] };
            }

            const files = fs.readdirSync(this.submissionsDir);
            const submissions = files
                .filter(file => file.endsWith('.json'))
                .map(file => {
                    try {
                        const content = fs.readFileSync(path.join(this.submissionsDir, file), 'utf8');
                        return JSON.parse(content);
                    } catch (err) {
                        console.error(`Error reading submission file ${file}:`, err);
                        return null;
                    }
                })
                .filter(s => s !== null && s.userId === studentId); // Filter by student ID
            
            console.log(`📊 Loaded ${submissions.length} submissions for student ${studentId}`);
            return { success: true, submissions };
        } catch (error) {
            console.error('❌ Error loading student submissions:', error);
            return { success: false, message: error.message, submissions: [] };
        }
    }
}

module.exports = AuthHandler;