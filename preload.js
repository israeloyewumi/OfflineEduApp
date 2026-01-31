// FILE 3 OF 5: preload.js - UPDATED FOR NEW LICENSE SYSTEM
// SAVE THIS AS: preload.js (REPLACE your old preload.js in the root folder)

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // ============================================
    // LICENSE OPERATIONS
    // ============================================
    
    activateLicense: (licenseKey) => {
        if (typeof licenseKey !== 'string') {
            return Promise.reject(new Error('Invalid license key'));
        }
        return ipcRenderer.invoke('activate-license', licenseKey);
    },

    getLicenseInfo: () => {
        return ipcRenderer.invoke('get-license-info');
    },

    checkActivation: () => {
        return ipcRenderer.invoke('check-activation');
    },

    // ============================================
    // AUTHENTICATION OPERATIONS
    // ============================================
    
    authenticateUser: (username, password, role) => {
        if (typeof username !== 'string' || typeof password !== 'string' || typeof role !== 'string') {
            return Promise.reject(new Error('Invalid credentials'));
        }
        return ipcRenderer.invoke('authenticate-user', { username, password, role });
    },

    registerUser: (username, password, role, name) => {
        if (typeof username !== 'string' || typeof password !== 'string' || typeof role !== 'string' || typeof name !== 'string') {
            return Promise.reject(new Error('Invalid registration data'));
        }
        return ipcRenderer.invoke('register-user', { username, password, role, name });
    },

    authenticateStudent: (password) => {
        if (typeof password !== 'string') {
            return Promise.reject(new Error('Invalid password'));
        }
        return ipcRenderer.invoke('authenticate-student', password);
    },

    createStudentProfile: (fullName, password, grade) => {
        if (typeof fullName !== 'string' || typeof password !== 'string') {
            return Promise.reject(new Error('Invalid profile data'));
        }
        return ipcRenderer.invoke('create-student-profile', { fullName, password, grade });
    },

    getCurrentUser: () => {
        return ipcRenderer.invoke('get-current-user');
    },

    logout: () => {
        return ipcRenderer.invoke('logout-user');
    },

    isFirstTimeSetup: () => {
        return ipcRenderer.invoke('is-first-time-setup');
    },

    // ============================================
    // ASSESSMENT OPERATIONS
    // ============================================
    
    saveAssessment: (assessmentData) => {
        return ipcRenderer.invoke('save-assessment', assessmentData);
    },

    loadAssessments: () => {
        return ipcRenderer.invoke('load-assessments');
    },

    deleteAssessment: (assessmentId) => {
        if (typeof assessmentId !== 'string') {
            return Promise.reject(new Error('Invalid assessment ID'));
        }
        return ipcRenderer.invoke('delete-assessment', assessmentId);
    },

    submitAssessment: (assessmentId, answers) => {
        if (typeof assessmentId !== 'string') {
            return Promise.reject(new Error('Invalid assessment ID'));
        }
        return ipcRenderer.invoke('submit-assessment', { assessmentId, answers });
    },

    loadSubmissions: () => {
        return ipcRenderer.invoke('load-submissions');
    },

    // ============================================
    // 🆕 NEW: STUDENT SUBMISSION OPERATIONS
    // ============================================
    
    /**
     * Save a student's completed assessment submission to permanent storage
     * @param {Object} submissionData - Complete submission object with scores, answers, etc.
     * @returns {Promise<Object>} - {success: boolean, submissionId?: string, message?: string}
     */
    saveSubmission: (submissionData) => {
        if (!submissionData || typeof submissionData !== 'object') {
            return Promise.reject(new Error('Invalid submission data'));
        }
        if (!submissionData.assessmentId || !submissionData.userId) {
            return Promise.reject(new Error('Submission must include assessmentId and userId'));
        }
        return ipcRenderer.invoke('save-submission', submissionData);
    },

    /**
     * Get all submissions for a specific student
     * @param {string} studentId - The student's unique ID
     * @returns {Promise<Object>} - {success: boolean, submissions: Array, message?: string}
     */
    getStudentSubmissions: (studentId) => {
        if (typeof studentId !== 'string' || !studentId) {
            return Promise.reject(new Error('Invalid student ID'));
        }
        return ipcRenderer.invoke('get-student-submissions', studentId);
    }
});