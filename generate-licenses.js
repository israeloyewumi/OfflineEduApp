/**
 * FILE 5 OF 5: generate-licenses.js - NEW LICENSE KEY GENERATOR
 * SAVE THIS AS: generate-licenses.js (REPLACE your old one in the root folder)
 * 
 * USAGE:
 * node generate-licenses.js
 * 
 * ⚠️ KEEP THIS FILE SECRET! Never distribute it with your app!
 */

const LicenseManager = require('./src/license-manager');
const fs = require('fs');
const readline = require('readline');

const licenseManager = new LicenseManager();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function generateSingleLicense() {
    console.log('\n╔════════════════════════════════════════╗');
    console.log('║     Generate Single License Key        ║');
    console.log('╚════════════════════════════════════════╝\n');

    const name = await question('Student/Teacher Name: ');
    const type = await question('Type (student/teacher): ');
    const daysInput = await question('Valid for how many days? (0 = no expiry): ');

    const days = parseInt(daysInput) || 0;

    if (!name || !type) {
        console.log('❌ Name and type are required!');
        return;
    }

    if (!['student', 'teacher'].includes(type.toLowerCase())) {
        console.log('❌ Type must be "student" or "teacher"');
        return;
    }

    // Generate license key
    const licenseKey = licenseManager.generateLicenseKey(name, type.toLowerCase(), days);

    console.log('\n✅ License Key Generated Successfully!\n');
    console.log('─'.repeat(60));
    console.log(licenseKey);
    console.log('─'.repeat(60));

    // Save to file
    const filename = `LICENSE_${name.replace(/\s+/g, '_')}_${Date.now()}.txt`;
    const expiryText = days > 0 ? `${days} days (${new Date(Date.now() + days * 86400000).toLocaleDateString()})` : 'No Expiry';
    
    const licenseDocument = `
╔════════════════════════════════════════════════════════════╗
║              OfflineEduApp License Key                     ║
╚════════════════════════════════════════════════════════════╝

Name:       ${name}
Type:       ${type}
Generated:  ${new Date().toLocaleString()}
Valid For:  ${expiryText}

─────────────────────────────────────────────────────────────

YOUR LICENSE KEY (Copy everything below this line):

${licenseKey}

─────────────────────────────────────────────────────────────

IMPORTANT INSTRUCTIONS:

1. Copy the entire license key above (the long text)
2. Install OfflineEduApp on your computer
3. When the app starts, it will ask for the license key
4. Paste the entire key and click "Activate License"
5. The license will be locked to that specific computer

⚠️  WARNING: This license can only be used on ONE computer.
   Once activated, it cannot be transferred to another device.

─────────────────────────────────────────────────────────────

For support, contact: [Your Contact Information]

Generated on: ${new Date().toISOString()}
`;

    fs.writeFileSync(filename, licenseDocument);
    console.log(`\n💾 License saved to: ${filename}\n`);
}

async function generateBatchLicenses() {
    console.log('\n╔════════════════════════════════════════╗');
    console.log('║      Generate Batch License Keys       ║');
    console.log('╚════════════════════════════════════════╝\n');

    const csvFile = await question('CSV file path (format: name,type,days): ');

    if (!fs.existsSync(csvFile)) {
        console.log('❌ File not found!');
        return;
    }

    const csvContent = fs.readFileSync(csvFile, 'utf8');
    const lines = csvContent.split('\n').filter(line => line.trim());

    // Skip header if exists
    const startIndex = lines[0].toLowerCase().includes('name') ? 1 : 0;

    const licenses = [];

    console.log('\n📝 Generating licenses...\n');

    for (let i = startIndex; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.trim());

        if (parts.length < 2) continue;

        const [name, type, daysStr] = parts;
        const days = parseInt(daysStr) || 0;

        if (!['student', 'teacher'].includes(type.toLowerCase())) {
            console.log(`⚠️  Skipping ${name}: Invalid type`);
            continue;
        }

        const licenseKey = licenseManager.generateLicenseKey(name, type.toLowerCase(), days);

        licenses.push({
            name: name,
            type: type,
            days: days,
            licenseKey: licenseKey
        });

        console.log(`✅ Generated license for: ${name}`);
    }

    // Save to CSV
    const outputCsv = `BATCH_LICENSES_${Date.now()}.csv`;
    let csvOutput = 'Name,Type,Valid Days,License Key\n';

    licenses.forEach(lic => {
        csvOutput += `"${lic.name}","${lic.type}",${lic.days},"${lic.licenseKey}"\n`;
    });

    fs.writeFileSync(outputCsv, csvOutput);

    // Save individual files
    const batchDir = `LICENSES_${Date.now()}`;
    fs.mkdirSync(batchDir, { recursive: true });

    licenses.forEach(lic => {
        const filename = `${lic.name.replace(/\s+/g, '_')}_license.txt`;
        const expiryText = lic.days > 0 ? `${lic.days} days` : 'No Expiry';

        const licenseDocument = `
╔════════════════════════════════════════════════════════════╗
║              OfflineEduApp License Key                     ║
╚════════════════════════════════════════════════════════════╝

Name:       ${lic.name}
Type:       ${lic.type}
Valid For:  ${expiryText}

YOUR LICENSE KEY:

${lic.licenseKey}

INSTRUCTIONS: Copy the entire key above and paste it when the app
asks for activation.

⚠️  This license can only be used on ONE computer.
`;
        fs.writeFileSync(`${batchDir}/${filename}`, licenseDocument);
    });

    console.log(`\n✅ Generated ${licenses.length} licenses`);
    console.log(`💾 CSV saved to: ${outputCsv}`);
    console.log(`📁 Individual files saved to: ${batchDir}/\n`);
}

async function main() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║         OfflineEduApp License Generator v2.0              ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    while (true) {
        console.log('Options:');
        console.log('  1. Generate single license');
        console.log('  2. Generate batch licenses from CSV');
        console.log('  3. Exit\n');

        const choice = await question('Select option (1-3): ');

        switch (choice.trim()) {
            case '1':
                await generateSingleLicense();
                break;
            case '2':
                await generateBatchLicenses();
                break;
            case '3':
                console.log('\n👋 Goodbye!\n');
                rl.close();
                process.exit(0);
            default:
                console.log('❌ Invalid option!\n');
        }
    }
}

// Run the generator
main().catch(error => {
    console.error('Error:', error);
    rl.close();
    process.exit(1);
});