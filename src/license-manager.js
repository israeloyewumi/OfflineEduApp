// FILE 1 OF 5: src/license-manager.js - COMPLETELY NEW SYSTEM
// SAVE THIS AS: src/license-manager.js (REPLACE the old one)
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const os = require('os');

class LicenseManager {
    constructor() {
        // Store license in hidden location
        const appData = process.env.APPDATA || path.join(os.homedir(), '.config');
        this.licenseDir = path.join(appData, '.eduapp_lic');
        this.licenseFile = path.join(this.licenseDir, 'lic.dat');
        
        // YOUR SECRET KEY - Keep this private! Change this to your own random string
this.SECRET = 'OfflineEdu2024!MySecret@#$Password';    }

    /**
     * STEP 1: Generate hardware ID (unique to each computer)
     */
    getHardwareID() {
        const cpus = os.cpus().map(cpu => cpu.model).join('');
        const platform = os.platform();
        const arch = os.arch();
        const hostname = os.hostname();
        
        // Create unique ID from hardware
        return crypto
            .createHash('sha256')
            .update(`${cpus}${platform}${arch}${hostname}`)
            .digest('hex')
            .substring(0, 32);
    }

    /**
     * STEP 2: Generate license key (YOU RUN THIS to create keys for users)
     * @param {string} name - User's name
     * @param {string} type - 'student' or 'teacher'
     * @param {number} days - Number of days until expiry (0 = no expiry)
     */
    generateLicenseKey(name, type = 'student', days = 365) {
        const licenseData = {
            n: name,                              // name
            t: type,                              // type
            i: crypto.randomBytes(8).toString('hex'), // unique ID
            c: new Date().toISOString(),          // created
            e: days > 0 ? new Date(Date.now() + days * 86400000).toISOString() : null // expiry
        };

        // Create signature
        const dataString = JSON.stringify(licenseData);
        const signature = crypto
            .createHmac('sha256', this.SECRET)
            .update(dataString)
            .digest('hex');

        // Combine data + signature
        const license = {
            d: licenseData,
            s: signature
        };

        // Return as Base64 (this is what you give to users)
        return Buffer.from(JSON.stringify(license)).toString('base64');
    }

    /**
     * STEP 3: Activate license (User does this on their computer)
     * @param {string} licenseKey - The key you generated
     */
    activateLicense(licenseKey) {
        try {
            // Decode license
            const decoded = Buffer.from(licenseKey, 'base64').toString('utf8');
            const license = JSON.parse(decoded);

            // Verify signature
            const dataString = JSON.stringify(license.d);
            const expectedSig = crypto
                .createHmac('sha256', this.SECRET)
                .update(dataString)
                .digest('hex');

            if (expectedSig !== license.s) {
                return { success: false, message: 'Invalid license key' };
            }

            // Check expiry
            if (license.d.e) {
                if (new Date(license.d.e) < new Date()) {
                    return { success: false, message: 'License has expired' };
                }
            }

            // Get hardware ID
            const hwid = this.getHardwareID();

            // Create activation record
            const activation = {
                lic: license.d,           // license data
                hw: hwid,                 // hardware ID
                a: new Date().toISOString() // activated date
            };

            // Encrypt and save
            const encrypted = this.encrypt(JSON.stringify(activation));
            
            // Create directory if needed
            if (!fs.existsSync(this.licenseDir)) {
                fs.mkdirSync(this.licenseDir, { recursive: true, mode: 0o700 });
            }

            // Save license file
            fs.writeFileSync(this.licenseFile, encrypted, { mode: 0o600 });

            return { 
                success: true, 
                message: 'License activated successfully',
                name: license.d.n,
                type: license.d.t
            };

        } catch (error) {
            return { success: false, message: 'Invalid license format' };
        }
    }

    /**
     * STEP 4: Check if app is activated
     */
    isActivated() {
        try {
            // Check if license file exists
            if (!fs.existsSync(this.licenseFile)) {
                return { activated: false, reason: 'Not activated' };
            }

            // Read and decrypt
            const encrypted = fs.readFileSync(this.licenseFile, 'utf8');
            const decrypted = this.decrypt(encrypted);
            
            if (!decrypted) {
                return { activated: false, reason: 'License corrupted' };
            }

            const activation = JSON.parse(decrypted);

            // CRITICAL: Verify hardware ID matches
            const currentHwid = this.getHardwareID();
            if (activation.hw !== currentHwid) {
                // License was copied from another computer!
                return { activated: false, reason: 'License invalid for this computer' };
            }

            // Check expiry
            if (activation.lic.e) {
                if (new Date(activation.lic.e) < new Date()) {
                    return { activated: false, reason: 'License expired' };
                }
            }

            return {
                activated: true,
                name: activation.lic.n,
                type: activation.lic.t,
                activatedDate: activation.a,
                expiryDate: activation.lic.e
            };

        } catch (error) {
            return { activated: false, reason: 'Error checking license' };
        }
    }

    /**
     * Get license info for display
     */
    getLicenseInfo() {
        const status = this.isActivated();
        if (status.activated) {
            return {
                name: status.name,
                type: status.type,
                activatedDate: status.activatedDate,
                expiryDate: status.expiryDate,
                daysRemaining: status.expiryDate 
                    ? Math.ceil((new Date(status.expiryDate) - new Date()) / 86400000)
                    : null
            };
        }
        return null;
    }

    /**
     * Deactivate (for testing only)
     */
    deactivate() {
        try {
            if (fs.existsSync(this.licenseFile)) {
                fs.unlinkSync(this.licenseFile);
            }
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    // Helper: Encrypt data
    encrypt(text) {
        const key = crypto.scryptSync(this.SECRET, 'salt', 32);
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        return iv.toString('hex') + ':' + encrypted;
    }

    // Helper: Decrypt data
    decrypt(text) {
        try {
            const parts = text.split(':');
            const iv = Buffer.from(parts[0], 'hex');
            const encrypted = parts[1];
            
            const key = crypto.scryptSync(this.SECRET, 'salt', 32);
            const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
            
            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            
            return decrypted;
        } catch (error) {
            return null;
        }
    }
}

module.exports = LicenseManager;