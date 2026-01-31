// src/auth.js - Authentication Manager (Browser-compatible version)
// This version uses IPC to communicate with the main process for file operations

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.activationToken = null;
        this.loadActivationToken();
    }

    // Load activation token from main process
    async loadActivationToken() {
        try {
            const result = await window.electronAPI.getActivationToken();
            if (result.success) {
                this.activationToken = result.token;
            }
        } catch (error) {
            console.error('Error loading activation token:', error);
        }
    }

    // Sanitize input to prevent injection attacks
    sanitizeInput(input) {
        if (typeof input !== 'string') return '';
        return input.trim().substring(0, 255).replace(/[<>{}[\]]/g, '');
    }

    // Authenticate user
    async authenticate(username, password, role) {
        // Input validation
        if (!username || !password || !role) {
            return { success: false, message: 'Missing required fields' };
        }

        const sanitizedUsername = this.sanitizeInput(username);
        const sanitizedPassword = this.sanitizeInput(password);
        const sanitizedRole = this.sanitizeInput(role);

        // Validate role
        if (!['student', 'teacher', 'admin'].includes(sanitizedRole)) {
            return { success: false, message: 'Invalid role' };
        }

        try {
            // Call main process to authenticate using the correct method name
            const result = await window.electronAPI.authenticateUser(
                sanitizedUsername, 
                sanitizedPassword, 
                sanitizedRole
            );

            if (result.success) {
                this.currentUser = result.user;
                return { success: true, user: this.currentUser };
            }
            
            return { success: false, message: result.message || 'Invalid credentials' };
        } catch (error) {
            console.error('Authentication error:', error);
            return { success: false, message: 'Authentication failed' };
        }
    }

    // Register new user
    async register(username, password, role, name) {
        // Input validation
        if (!username || !password || !role || !name) {
            return { success: false, message: 'Missing required fields' };
        }

        const sanitizedUsername = this.sanitizeInput(username);
        const sanitizedPassword = this.sanitizeInput(password);
        const sanitizedRole = this.sanitizeInput(role);
        const sanitizedName = this.sanitizeInput(name);

        // Validate inputs
        if (sanitizedUsername.length < 3 || sanitizedUsername.length > 50) {
            return { success: false, message: 'Username must be between 3 and 50 characters' };
        }

        if (sanitizedPassword.length < 6) {
            return { success: false, message: 'Password must be at least 6 characters' };
        }

        if (!['student', 'teacher', 'admin'].includes(sanitizedRole)) {
            return { success: false, message: 'Invalid role' };
        }

        try {
            // Call main process to register user using the correct method name
            const result = await window.electronAPI.registerUser(
                sanitizedUsername,
                sanitizedPassword,
                sanitizedRole,
                sanitizedName
            );

            return result;
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'Registration failed' };
        }
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Logout
    logout() {
        this.currentUser = null;
    }

    // Check if student profile exists (first-time setup check)
    async isFirstTimeSetup() {
        try {
            const result = await window.electronAPI.isFirstTimeSetup();
            return result.isFirstTime;
        } catch (error) {
            console.error('Error checking first time setup:', error);
            return true;
        }
    }

    // Create student profile (first-time setup)
    async createStudentProfile(fullName, password, grade) {
        // Input validation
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
            // Call main process to create profile with grade
            const result = await window.electronAPI.createStudentProfile(
                sanitizedFullName,
                sanitizedPassword,
                sanitizedGrade
            );

            return result;
        } catch (error) {
            console.error('Error creating student profile:', error);
            return { success: false, message: 'Failed to create profile' };
        }
    }

    // Load student profile
    async loadStudentProfile() {
        try {
            const result = await window.electronAPI.getCurrentUser();
            return result.success ? result.user : null;
        } catch (error) {
            console.error('Error loading student profile:', error);
            return null;
        }
    }

    // Authenticate student with profile
    async authenticateStudent(password) {
        // Input validation
        if (!password) {
            return { success: false, message: 'Password required' };
        }

        const sanitizedPassword = this.sanitizeInput(password);
        
        try {
            const result = await window.electronAPI.authenticateStudent(sanitizedPassword);
            
            if (result.success) {
                this.currentUser = result.user;
                return { success: true, user: this.currentUser };
            }
            
            return { success: false, message: result.message || 'Incorrect password' };
        } catch (error) {
            console.error('Student authentication error:', error);
            return { success: false, message: 'Authentication failed' };
        }
    }
}

// Make AuthManager globally available (no module.exports in browser)
window.AuthManager = AuthManager;