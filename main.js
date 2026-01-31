// FILE 2 OF 5: main.js - UPDATED WITH NEW LICENSE SYSTEM
// SAVE THIS AS: main.js (REPLACE your old main.js in the root folder)

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const LicenseManager = require('./src/license-manager');
const AuthHandler = require('./auth-handler');

let mainWindow;
const licenseManager = new LicenseManager();
const authHandler = new AuthHandler();

/**
 * Create the activation window (shown when not activated)
 */
function createActivationWindow() {
    console.log('📋 Creating activation window...');
    
    const activationWindow = new BrowserWindow({
        width: 500,
        height: 600,
        resizable: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        },
        autoHideMenuBar: true
    });

    activationWindow.loadFile('activation.html');
    return activationWindow;
}

/**
 * Create the main app window (shown when activated)
 */
function createMainWindow() {
    console.log('✅ Creating main window...');
    
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    mainWindow.loadFile('index.html');
}

/**
 * App initialization
 */
app.whenReady().then(() => {
    console.log('🚀 App starting...');
    
    // Check if app is activated
    const status = licenseManager.isActivated();
    
    if (status.activated) {
        console.log('✅ License valid:', status.name);
        createMainWindow();
    } else {
        console.log('❌ Not activated:', status.reason);
        createActivationWindow();
    }
});

// ============================================
// LICENSE IPC HANDLERS
// ============================================

/**
 * Handle license activation request
 */
ipcMain.handle('activate-license', async (event, licenseKey) => {
    console.log('🔑 License activation requested...');
    
    const result = licenseManager.activateLicense(licenseKey);
    
    if (result.success) {
        console.log('✅ Activation successful:', result.name);
        
        // Close activation window and open main window
        const activationWindow = BrowserWindow.getFocusedWindow();
        if (activationWindow) {
            activationWindow.close();
        }
        
        createMainWindow();
    } else {
        console.log('❌ Activation failed:', result.message);
    }
    
    return result;
});

/**
 * Get current license info
 */
ipcMain.handle('get-license-info', async () => {
    const info = licenseManager.getLicenseInfo();
    return info || { error: 'No license found' };
});

/**
 * Check activation status
 */
ipcMain.handle('check-activation', async () => {
    return licenseManager.isActivated();
});

// ============================================
// AUTHENTICATION IPC HANDLERS (Keep existing)
// ============================================

ipcMain.handle('authenticate-user', async (event, { username, password, role }) => {
    return authHandler.authenticate(username, password, role);
});

ipcMain.handle('register-user', async (event, { username, password, role, name }) => {
    return authHandler.register(username, password, role, name);
});

ipcMain.handle('authenticate-student', async (event, password) => {
    return authHandler.authenticateStudent(password);
});

ipcMain.handle('create-student-profile', async (event, { fullName, password, grade }) => {
    return authHandler.createStudentProfile(fullName, password, grade);
});

ipcMain.handle('get-current-user', async () => {
    const user = authHandler.getCurrentUser();
    if (user) {
        return { success: true, user };
    }
    return { success: false, message: 'No user logged in' };
});

ipcMain.handle('logout-user', async () => {
    authHandler.logout();
    return { success: true };
});

ipcMain.handle('is-first-time-setup', async () => {
    const isFirstTime = authHandler.isFirstTimeSetup();
    return { success: true, isFirstTime };
});

// ============================================
// ASSESSMENT IPC HANDLERS (Keep existing)
// ============================================

ipcMain.handle('save-assessment', async (event, assessmentData) => {
    return authHandler.saveAssessment(assessmentData);
});

ipcMain.handle('load-assessments', async () => {
    return authHandler.loadAssessments();
});

ipcMain.handle('delete-assessment', async (event, assessmentId) => {
    return authHandler.deleteAssessment(assessmentId);
});

ipcMain.handle('submit-assessment', async (event, { assessmentId, answers }) => {
    return authHandler.submitAssessment(assessmentId, answers);
});

ipcMain.handle('load-submissions', async () => {
    return authHandler.loadSubmissions();
});

// ============================================
// 🆕 NEW: STUDENT SUBMISSION IPC HANDLERS
// ============================================

/**
 * Save a student's completed assessment submission
 * This replaces localStorage-based storage for permanent file storage
 */
ipcMain.handle('save-submission', async (event, submissionData) => {
    console.log('💾 Saving student submission...');
    try {
        const result = authHandler.saveSubmission(submissionData);
        if (result.success) {
            console.log('✅ Submission saved successfully:', result.submissionId);
        } else {
            console.error('❌ Failed to save submission:', result.message);
        }
        return result;
    } catch (error) {
        console.error('❌ Error in save-submission handler:', error);
        return { success: false, message: error.message };
    }
});

/**
 * Get all submissions for a specific student
 * Used when student logs in to load their assessment history
 */
ipcMain.handle('get-student-submissions', async (event, studentId) => {
    console.log('📊 Loading submissions for student:', studentId);
    try {
        const result = authHandler.getStudentSubmissions(studentId);
        if (result.success) {
            console.log(`✅ Loaded ${result.submissions.length} submissions`);
        } else {
            console.error('❌ Failed to load submissions:', result.message);
        }
        return result;
    } catch (error) {
        console.error('❌ Error in get-student-submissions handler:', error);
        return { success: false, message: error.message, submissions: [] };
    }
});

// ============================================
// APP LIFECYCLE
// ============================================

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        const status = licenseManager.isActivated();
        if (status.activated) {
            createMainWindow();
        } else {
            createActivationWindow();
        }
    }
});

console.log('✅ Main process initialized');