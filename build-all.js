// build-all.js - Save this in your project root
// Run with: node build-all.js

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Dual Build Process...\n');

const originalPackage = JSON.parse(fs.readFileSync('package.json', 'utf8'));

function runCommand(command) {
    // Use npx to run local electron-builder
    const isWindows = process.platform === 'win32';
    const fullCommand = isWindows ? command : command.replace(/set \w+=\w+ && /, '');
    
    execSync(fullCommand, { 
        stdio: 'inherit',
        shell: true 
    });
}

// ===================================
// BUILD 1: Modern (Windows 10+)
// ===================================
console.log('📦 Building MODERN version (Windows 10+)...');
console.log('   Using Electron 28');

try {
    // Set build type and run electron-builder via npx
    if (process.platform === 'win32') {
        runCommand('set BUILD_TYPE=modern && npx electron-builder --win --x64 --ia32');
    } else {
        runCommand('BUILD_TYPE=modern npx electron-builder --win --x64 --ia32');
    }
    
    // Rename output files
    const distDir = path.join(__dirname, 'dist');
    if (!fs.existsSync(distDir)) {
        console.log('❌ Dist folder not found. Build may have failed.');
        process.exit(1);
    }
    
    const files = fs.readdirSync(distDir);
    
    files.forEach(file => {
        if (file.endsWith('.exe') && !file.includes('legacy') && !file.includes('modern')) {
            const oldPath = path.join(distDir, file);
            const newPath = path.join(distDir, file.replace('.exe', '-modern-win10plus.exe'));
            if (fs.existsSync(oldPath)) {
                fs.renameSync(oldPath, newPath);
                console.log(`   ✅ Created: ${path.basename(newPath)}`);
            }
        }
    });
    
    console.log('✅ Modern build complete!\n');
} catch (error) {
    console.error('❌ Modern build failed:', error.message);
    process.exit(1);
}

// ===================================
// BUILD 2: Legacy (Windows 7/8)
// ===================================
console.log('📦 Building LEGACY version (Windows 7/8)...');
console.log('   Switching to Electron 21...');

try {
    // Backup current package.json
    const backupPath = 'package.json.backup';
    fs.writeFileSync(backupPath, JSON.stringify(originalPackage, null, 2));
    
    // Install Electron 21
    console.log('   Installing Electron 21.4.4...');
    execSync('npm install electron@21.4.4 --save-dev --legacy-peer-deps', { 
        stdio: 'inherit',
        shell: true 
    });
    
    // Build with Electron 21
    console.log('   Building...');
    if (process.platform === 'win32') {
        runCommand('set BUILD_TYPE=legacy && npx electron-builder --win --x64 --ia32');
    } else {
        runCommand('BUILD_TYPE=legacy npx electron-builder --win --x64 --ia32');
    }
    
    // Rename output files
    const distDir = path.join(__dirname, 'dist');
    const files = fs.readdirSync(distDir);
    
    files.forEach(file => {
        if (file.endsWith('.exe') && !file.includes('legacy') && !file.includes('modern')) {
            const oldPath = path.join(distDir, file);
            const newPath = path.join(distDir, file.replace('.exe', '-legacy-win7-8.exe'));
            if (fs.existsSync(oldPath)) {
                fs.renameSync(oldPath, newPath);
                console.log(`   ✅ Created: ${path.basename(newPath)}`);
            }
        }
    });
    
    // Restore Electron 28
    console.log('   Restoring Electron 28...');
    execSync('npm install electron@28.0.0 --save-dev --legacy-peer-deps', { 
        stdio: 'inherit',
        shell: true 
    });
    
    // Restore original package.json
    if (fs.existsSync('package.json')) {
        fs.unlinkSync('package.json');
    }
    fs.renameSync(backupPath, 'package.json');
    
    console.log('✅ Legacy build complete!\n');
} catch (error) {
    console.error('❌ Legacy build failed:', error.message);
    
    // Try to restore
    if (fs.existsSync('package.json.backup')) {
        if (fs.existsSync('package.json')) {
            fs.unlinkSync('package.json');
        }
        fs.renameSync('package.json.backup', 'package.json');
        console.log('Package.json restored');
    }
    
    process.exit(1);
}

// ===================================
// SUMMARY
// ===================================
console.log('🎉 BUILD COMPLETE!\n');
console.log('📁 Your builds are in the "dist" folder:');

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
    const files = fs.readdirSync(distDir).filter(f => f.endsWith('.exe'));
    files.forEach(file => {
        const stats = fs.statSync(path.join(distDir, file));
        const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
        console.log(`   - ${file} (${sizeMB} MB)`);
    });
}

console.log('\n💡 Distribution Guide:');
console.log('   - *-modern-win10plus.exe  → For Windows 10, 11');
console.log('   - *-legacy-win7-8.exe     → For Windows 7, 8, 8.1\n');