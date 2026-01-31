// Login Component with Registration Feature
// Make LoginComponent globally available
class LoginComponent {
    constructor(authManager) {
        this.authManager = authManager;
        this.selectedRole = 'student';
        this.isFirstTime = false;
        this.showRegistration = false; // Toggle between login and registration
    }

    async render() {
        // Check if this is first-time setup (now async)
        this.isFirstTime = await this.authManager.isFirstTimeSetup();
        
        if (this.isFirstTime) {
            return this.renderFirstTimeSetup();
        }
        
        // Show registration or login based on state
        if (this.showRegistration) {
            return this.renderRegistration();
        }
        
        return this.renderNormalLogin();
    }

renderFirstTimeSetup() {
    return `
        <div class="login-container animate__animated animate__fadeIn">
            <div class="login-header">
                <h1>🎓 Welcome to EduApp</h1>
                <p>First-Time Setup - Student Registration</p>
            </div>
            
            <div class="first-time-notice">
                <div class="notice-icon">ℹ️</div>
                <p>Please enter your complete government name, select your grade, and create a password. This information will be used throughout the app.</p>
            </div>

            <form id="setupForm">
                <div class="form-group">
                    <label for="fullName">Complete Government Name</label>
                    <input type="text" 
                           id="fullName" 
                           class="form-control" 
                           placeholder="e.g., John Michael Doe"
                           required
                           minlength="3">
                    <small class="form-hint">Enter your full legal name as it appears on official documents</small>
                </div>
                
                <div class="form-group">
                    <label for="studentGrade">Grade/Class</label>
                    <select id="studentGrade" class="form-control" required>
                        <option value="">-- Select Your Grade --</option>
                        <option value="Grade 1 (Primary 1)">Grade 1 (Primary 1)</option>
                        <option value="Grade 2 (Primary 2)">Grade 2 (Primary 2)</option>
                        <option value="Grade 3 (Primary 3)">Grade 3 (Primary 3)</option>
                        <option value="Grade 4 (Primary 4)">Grade 4 (Primary 4)</option>
                        <option value="Grade 5 (Primary 5)">Grade 5 (Primary 5)</option>
                        <option value="Grade 6 (Primary 6)">Grade 6 (Primary 6)</option>
                        <option value="Grade 7 (JSS1)">Grade 7 (JSS1)</option>
                        <option value="Grade 8 (JSS2)">Grade 8 (JSS2)</option>
                        <option value="Grade 9 (JSS3)">Grade 9 (JSS3)</option>
                        <option value="Grade 10 (SS1)">Grade 10 (SS1)</option>
                        <option value="Grade 11 (SS2)">Grade 11 (SS2)</option>
                        <option value="Grade 12 (SS3)">Grade 12 (SS3)</option>
                    </select>
                    <small class="form-hint">Select your current grade level</small>
                </div>
                
                <div class="form-group">
                    <label for="password">Create Password</label>
                    <input type="password" 
                           id="password" 
                           class="form-control" 
                           placeholder="Create a strong password"
                           required
                           minlength="4">
                    <small class="form-hint">Choose a password you'll remember</small>
                </div>
                
                <div class="form-group">
                    <label for="confirmPassword">Confirm Password</label>
                    <input type="password" 
                           id="confirmPassword" 
                           class="form-control" 
                           placeholder="Re-enter your password"
                           required>
                </div>
                
                <div class="error-message" id="errorMessage"></div>
                
                <button type="submit" class="btn-login">
                    ✅ Complete Setup
                </button>
            </form>
        </div>
    `;
}
    renderRegistration() {
        return `
            <div class="login-container animate__animated animate__fadeIn">
                <div class="login-header">
                    <h1>📚 Teacher Registration</h1>
                    <p>Create your teacher account</p>
                </div>

                <form id="registrationForm">
                    <div class="form-group">
                        <label for="regFullName">Full Name</label>
                        <input type="text" 
                               id="regFullName" 
                               class="form-control" 
                               placeholder="Enter your full name"
                               required
                               minlength="3">
                        <small class="form-hint">Your complete name</small>
                    </div>

                    <div class="form-group">
                        <label for="regUsername">Username</label>
                        <input type="text" 
                               id="regUsername" 
                               class="form-control" 
                               placeholder="Choose a username"
                               required
                               minlength="3"
                               maxlength="50">
                        <small class="form-hint">3-50 characters, used for login</small>
                    </div>
                    
                    <div class="form-group">
                        <label for="regPassword">Password</label>
                        <input type="password" 
                               id="regPassword" 
                               class="form-control" 
                               placeholder="Create a password"
                               required
                               minlength="6">
                        <small class="form-hint">Minimum 6 characters</small>
                    </div>
                    
                    <div class="form-group">
                        <label for="regConfirmPassword">Confirm Password</label>
                        <input type="password" 
                               id="regConfirmPassword" 
                               class="form-control" 
                               placeholder="Re-enter password"
                               required>
                    </div>
                    
                    <div class="error-message" id="errorMessage"></div>
                    <div class="success-message" id="successMessage" style="display: none;"></div>
                    
                    <button type="submit" class="btn-login">
                        ✅ Register Teacher Account
                    </button>
                    
                    <div style="text-align: center; margin-top: 15px;">
                        <a href="#" id="backToLoginLink" style="color: #4CAF50; text-decoration: none;">
                            ← Back to Login
                        </a>
                    </div>
                </form>
            </div>
        `;
    }

    renderNormalLogin() {
        return `
            <div class="login-container animate__animated animate__fadeIn">
                <div class="login-header">
                    <h1>🎓 EduApp</h1>
                    <p>Offline Educational Platform</p>
                </div>
                
                <div class="role-selector">
                    <div class="role-option ${this.selectedRole === 'student' ? 'active' : ''}" 
                         data-role="student">
                        👨‍🎓 Student
                    </div>
                    <div class="role-option ${this.selectedRole === 'teacher' ? 'active' : ''}" 
                         data-role="teacher">
                        👩‍🏫 Teacher
                    </div>
                </div>

                <form id="loginForm">
                    ${this.selectedRole === 'student' ? `
                        <div class="form-group">
                            <label for="password">Password</label>
                            <input type="password" 
                                   id="password" 
                                   class="form-control" 
                                   placeholder="Enter your password"
                                   required>
                        </div>
                    ` : `
                        <div class="form-group">
                            <label for="username">Username</label>
                            <input type="text" id="username" class="form-control" placeholder="Enter username" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="password">Password</label>
                            <input type="password" id="password" class="form-control" placeholder="Enter password" required>
                        </div>
                    `}
                    
                    <div class="error-message" id="errorMessage"></div>
                    
                    <button type="submit" class="btn-login">Login</button>
                    
                    ${this.selectedRole === 'teacher' ? `
                        <div style="text-align: center; margin-top: 15px;">
                            <span style="color: #666;">Don't have an account? </span>
                            <a href="#" id="showRegisterLink" style="color: #4CAF50; text-decoration: none; font-weight: bold;">
                                Register here
                            </a>
                        </div>
                    ` : ''}
                </form>
            </div>
        `;
    }

    bindEvents() {
        if (this.isFirstTime) {
            this.bindSetupEvents();
        } else if (this.showRegistration) {
            this.bindRegistrationEvents();
        } else {
            this.bindLoginEvents();
        }
    }

    bindSetupEvents() {
        const setupForm = document.getElementById('setupForm');
        
        if (setupForm) {
            setupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFirstTimeSetup();
            });
        }
    }

    bindRegistrationEvents() {
        const registrationForm = document.getElementById('registrationForm');
        const backToLoginLink = document.getElementById('backToLoginLink');
        
        if (registrationForm) {
            registrationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration();
            });
        }

        if (backToLoginLink) {
            backToLoginLink.addEventListener('click', async (e) => {
                e.preventDefault();
                this.showRegistration = false;
                const appDiv = document.getElementById('app');
                appDiv.innerHTML = await this.render();
                this.bindEvents();
            });
        }
    }

    bindLoginEvents() {
        // Role selection
        document.querySelectorAll('.role-option').forEach(option => {
            option.addEventListener('click', async (e) => {
                document.querySelectorAll('.role-option').forEach(opt => opt.classList.remove('active'));
                e.target.classList.add('active');
                this.selectedRole = e.target.dataset.role;
                
                // Re-render form based on role
                const appDiv = document.getElementById('app');
                appDiv.innerHTML = await this.render();
                this.bindEvents();
            });
        });

        // Show registration link
        const showRegisterLink = document.getElementById('showRegisterLink');
        if (showRegisterLink) {
            showRegisterLink.addEventListener('click', async (e) => {
                e.preventDefault();
                this.showRegistration = true;
                const appDiv = document.getElementById('app');
                appDiv.innerHTML = await this.render();
                this.bindEvents();
            });
        }

        // Login form submission
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }

    async handleRegistration() {
        const fullName = document.getElementById('regFullName').value.trim();
        const username = document.getElementById('regUsername').value.trim();
        const password = document.getElementById('regPassword').value.trim();
        const confirmPassword = document.getElementById('regConfirmPassword').value.trim();
        const submitButton = document.querySelector('.btn-login');
        const errorDiv = document.getElementById('errorMessage');
        const successDiv = document.getElementById('successMessage');
        
        // Clear previous messages
        errorDiv.style.display = 'none';
        successDiv.style.display = 'none';
        
        // Validation
        if (!fullName || fullName.length < 3) {
            this.showError('Full name must be at least 3 characters');
            return;
        }
        
        if (!username || username.length < 3 || username.length > 50) {
            this.showError('Username must be between 3 and 50 characters');
            return;
        }
        
        if (!password || password.length < 6) {
            this.showError('Password must be at least 6 characters');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showError('Passwords do not match');
            return;
        }
        
        // Disable button
        submitButton.disabled = true;
        submitButton.textContent = 'Creating account...';
        
        try {
            const result = await this.authManager.register(username, password, 'teacher', fullName);
            
            if (result.success) {
                // Show success message
                successDiv.textContent = '✅ Account created successfully! Redirecting to login...';
                successDiv.style.display = 'block';
                successDiv.style.color = '#4CAF50';
                successDiv.style.padding = '10px';
                successDiv.style.borderRadius = '4px';
                successDiv.style.backgroundColor = '#e8f5e9';
                successDiv.style.marginBottom = '15px';
                
                // Wait 2 seconds then redirect to login
                setTimeout(async () => {
                    this.showRegistration = false;
                    const appDiv = document.getElementById('app');
                    appDiv.innerHTML = await this.render();
                    this.bindEvents();
                }, 2000);
            } else {
                this.showError(result.message || 'Registration failed');
                submitButton.disabled = false;
                submitButton.textContent = '✅ Register Teacher Account';
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showError('Registration failed: ' + error.message);
            submitButton.disabled = false;
            submitButton.textContent = '✅ Register Teacher Account';
        }
    }

    async handleFirstTimeSetup() {
        const fullName = document.getElementById('fullName').value.trim();
        const studentGrade = document.getElementById('studentGrade').value;
        const password = document.getElementById('password').value.trim();
        const confirmPassword = document.getElementById('confirmPassword').value.trim();
        const submitButton = document.querySelector('.btn-login');
        
        // Validation
        if (!fullName || fullName.length < 3) {
            this.showError('Please enter your complete name (at least 3 characters)');
            return;
        }
        
        if (!studentGrade) {
            this.showError('Please select your grade/class');
            return;
        }
        
        if (!password || password.length < 4) {
            this.showError('Password must be at least 4 characters long');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showError('Passwords do not match');
            return;
        }
        
        // Disable button to prevent double submission
        submitButton.disabled = true;
        submitButton.textContent = 'Creating profile...';
        
        try {
            // Create profile with grade
            const result = await this.authManager.createStudentProfile(fullName, password, studentGrade);
            
            console.log('Profile creation result:', result);
            
            if (result.success) {
                // Auto-login after successful setup
                const loginResult = await this.authManager.authenticateStudent(password);
                
                if (loginResult.success) {
                    console.log('Auto-login successful');
                    const event = new CustomEvent('loginSuccess', { 
                        detail: { user: loginResult.user } 
                    });
                    document.dispatchEvent(event);
                } else {
                    this.showError('Profile created but login failed. Please try logging in manually.');
                    setTimeout(() => {
                        window.location.reload();
                    }, 2000);
                }
            } else {
                this.showError(result.message || 'Failed to create profile. Please try again.');
                submitButton.disabled = false;
                submitButton.textContent = '✅ Complete Setup';
            }
        } catch (error) {
            console.error('Setup error:', error);
            this.showError('An error occurred during setup: ' + error.message);
            submitButton.disabled = false;
            submitButton.textContent = '✅ Complete Setup';
        }
    }

    async handleLogin() {
        const password = document.getElementById('password').value.trim();
        const errorDiv = document.getElementById('errorMessage');
        const submitButton = document.querySelector('.btn-login');

        if (this.selectedRole === 'student') {
            // Student login (password only)
            if (!password) {
                this.showError('Please enter your password');
                return;
            }
            
            submitButton.disabled = true;
            submitButton.textContent = 'Logging in...';
            
            try {
                const result = await this.authManager.authenticateStudent(password);
                
                if (result.success) {
                    errorDiv.style.display = 'none';
                    const event = new CustomEvent('loginSuccess', { 
                        detail: { user: result.user } 
                    });
                    document.dispatchEvent(event);
                } else {
                    this.showError(result.message);
                    submitButton.disabled = false;
                    submitButton.textContent = 'Login';
                }
            } catch (error) {
                console.error('Login error:', error);
                this.showError('Login failed: ' + error.message);
                submitButton.disabled = false;
                submitButton.textContent = 'Login';
            }
        } else {
            // Teacher login
            const username = document.getElementById('username').value.trim();
            
            if (!username || !password) {
                this.showError('Please enter both username and password');
                return;
            }

            submitButton.disabled = true;
            submitButton.textContent = 'Logging in...';
            
            try {
                const result = await this.authManager.authenticate(username, password, this.selectedRole);
                
                if (result.success) {
                    errorDiv.style.display = 'none';
                    const event = new CustomEvent('loginSuccess', { 
                        detail: { user: result.user } 
                    });
                    document.dispatchEvent(event);
                } else {
                    this.showError(result.message);
                    submitButton.disabled = false;
                    submitButton.textContent = 'Login';
                }
            } catch (error) {
                console.error('Login error:', error);
                this.showError('Login failed: ' + error.message);
                submitButton.disabled = false;
                submitButton.textContent = 'Login';
            }
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    }
}

// Make LoginComponent available globally
window.LoginComponent = LoginComponent;