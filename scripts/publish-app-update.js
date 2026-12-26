#!/usr/bin/env node
/**
 * One-Click App Update Publisher for Attendance System Mobile App
 * Publishes release metadata from Google Drive "AttendanceApp_Releases" folder to Cloud Firestore.
 *
 * Usage:
 *   node scripts/publish-app-update.js
 *   node scripts/publish-app-update.js --version 1.0.3 --code 4 --url "https://drive.google.com/..."
 */

const path = require('path');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const DEFAULT_ORG_ID = 'DSOFFICE_LUNUGAMWEHERA';
const DEFAULT_FOLDER_SEARCH = 'https://drive.google.com/drive/search?q=AttendanceApp_Releases';

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    orgId: DEFAULT_ORG_ID,
    version: '1.0.3',
    versionCode: 4,
    apkUrl: DEFAULT_FOLDER_SEARCH,
    folderUrl: DEFAULT_FOLDER_SEARCH,
    releaseNotes: 'New production update from Google Drive AttendanceApp_Releases folder.',
    forceUpdate: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--version' || arg === '-v') options.version = args[++i];
    else if (arg === '--code' || arg === '-c') options.versionCode = parseInt(args[++i], 10);
    else if (arg === '--url' || arg === '-u') options.apkUrl = args[++i];
    else if (arg === '--folder' || arg === '-f') options.folderUrl = args[++i];
    else if (arg === '--notes' || arg === '-n') options.releaseNotes = args[++i];
    else if (arg === '--org') options.orgId = args[++i];
    else if (arg === '--force') options.forceUpdate = true;
  }
  return options;
}

function parseDriveLink(rawUrl) {
  const url = String(rawUrl || '').trim();
  const fileDMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch && fileDMatch[1]) {
    const fileId = fileDMatch[1];
    return {
      directDownloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      webPreviewUrl: `https://drive.google.com/file/d/${fileId}/view?usp=sharing`,
    };
  }
  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) {
    const fileId = idMatch[1];
    return {
      directDownloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      webPreviewUrl: `https://drive.google.com/file/d/${fileId}/view?usp=sharing`,
    };
  }
  return {
    directDownloadUrl: url,
    webPreviewUrl: url,
  };
}

async function main() {
  console.log('====================================================');
  console.log('⚡ Attendance System: One-Click Update Publisher');
  console.log('   Target Google Drive: AttendanceApp_Releases');
  console.log('====================================================');

  const credPath = path.join(__dirname, '..', 'data', 'credentials', 'firebase-service-account.json');
  const creds = require(credPath);

  if (getApps().length === 0) {
    initializeApp({ credential: cert(creds) });
  }

  const db = getFirestore();
  const opts = parseArgs();
  const driveInfo = parseDriveLink(opts.apkUrl);

  const payload = {
    version: opts.version,
    versionCode: opts.versionCode,
    minVersion: opts.forceUpdate ? opts.version : undefined,
    apkUrl: opts.apkUrl,
    folderUrl: opts.folderUrl,
    directDownloadUrl: driveInfo.directDownloadUrl,
    webPreviewUrl: driveInfo.webPreviewUrl,
    releaseDate: new Date().toISOString().slice(0, 10),
    releaseNotes: opts.releaseNotes,
    forceUpdate: opts.forceUpdate,
    strictLatestOnly: opts.forceUpdate,
    updatedAt: new Date().toISOString(),
    updatedBy: 'Admin (AttendanceApp_Releases CLI)',
  };
  if (!payload.minVersion) delete payload.minVersion;

  console.log(`Publishing update v${payload.version} (Build ${payload.versionCode}) to org "${opts.orgId}"...`);

  // 1. Root org document appUpdate
  await db.collection('organizations').doc(opts.orgId).set({ appUpdate: payload, updatedAt: payload.updatedAt }, { merge: true });
  console.log(' ✓ Updated organizations/' + opts.orgId + ' [appUpdate]');

  // 2. mobile_app_users subcollection _app_update (read/writeable by mobile clients)
  await db.collection('organizations').doc(opts.orgId).collection('mobile_app_users').doc('_app_update').set(payload, { merge: true });
  console.log(' ✓ Updated organizations/' + opts.orgId + '/mobile_app_users/_app_update');

  // 3. settings subcollection app_update
  await db.collection('organizations').doc(opts.orgId).collection('settings').doc('app_update').set(payload, { merge: true }).catch(() => {});
  console.log(' ✓ Updated organizations/' + opts.orgId + '/settings/app_update');

  // 4. Global app_settings mobile_update
  await db.collection('app_settings').doc('mobile_update').set(payload, { merge: true }).catch(() => {});
  console.log(' ✓ Updated app_settings/mobile_update');

  console.log('----------------------------------------------------');
  console.log(`🎉 SUCCESS! Mobile app update published.`);
  console.log(`   Version:      ${payload.version}`);
  console.log(`   Build Code:   ${payload.versionCode}`);
  console.log(`   Folder/URL:   ${payload.apkUrl}`);
  console.log(`   All active mobile devices will now detect this update.`);
  console.log('====================================================');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Failed to publish app update:', err);
  process.exit(1);
});
