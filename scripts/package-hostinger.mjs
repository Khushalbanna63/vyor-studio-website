import { execSync } from 'node:child_process';
import { existsSync, rmSync, mkdirSync, cpSync } from 'node:fs';
import { join } from 'node:path';

const rootDir = process.cwd();
const distDir = join(rootDir, 'dist');
const staticZip = join(rootDir, 'hostinger-public_html.zip');

const frameworkUploadDir = join(rootDir, 'hostinger-framework-upload');
const frameworkZip = join(rootDir, 'hostinger-framework-deployment.zip');

console.log('1. Building website for production...');
execSync('npm run build', { stdio: 'inherit' });

// -------------------------------------------------------------
// Package 1: hostinger-public_html.zip (for File Manager -> public_html)
// -------------------------------------------------------------
console.log('\n2. Packaging static files into hostinger-public_html.zip (for public_html)...');
if (existsSync(staticZip)) rmSync(staticZip);

try {
  execSync('cmd /c "robocopy dist hostinger-upload /E /NP /NDL /NFL & exit 0"', { stdio: 'ignore' });
} catch {}

const psStaticCommand = `powershell -ExecutionPolicy Bypass -Command "& { Add-Type -AssemblyName 'System.IO.Compression.FileSystem'; [System.IO.Compression.ZipFile]::CreateFromDirectory('${distDir.replace(/'/g, "''")}', '${staticZip.replace(/'/g, "''")}', [System.IO.Compression.CompressionLevel]::Optimal, $false) }"`;
execSync(psStaticCommand, { stdio: 'inherit' });
console.log('✔ Created: hostinger-public_html.zip');

// -------------------------------------------------------------
// Package 2: hostinger-framework-deployment.zip (for Hostinger Framework/Node.js Deployment)
// -------------------------------------------------------------
console.log('\n3. Packaging full project into hostinger-framework-deployment.zip (for Hostinger Framework Deployments)...');
if (existsSync(frameworkUploadDir)) rmSync(frameworkUploadDir, { recursive: true, force: true });
if (existsSync(frameworkZip)) rmSync(frameworkZip);

mkdirSync(frameworkUploadDir, { recursive: true });

// Core files needed by Hostinger's Vite / React / Node framework detector
const filesToCopy = [
  'package.json',
  'package-lock.json',
  'vite.config.ts',
  'index.html',
  'server.js',
  'tsconfig.json',
  'tsconfig.app.json',
  'tsconfig.node.json',
  'tailwind.config.js',
  'postcss.config.js',
  'vercel.json',
  'netlify.toml'
];

for (const file of filesToCopy) {
  const src = join(rootDir, file);
  if (existsSync(src)) {
    cpSync(src, join(frameworkUploadDir, file));
  }
}

// Core directories
const dirsToCopy = ['src', 'public', 'dist', 'scripts'];
for (const dir of dirsToCopy) {
  const src = join(rootDir, dir);
  if (existsSync(src)) {
    cpSync(src, join(frameworkUploadDir, dir), { recursive: true });
  }
}

const psFrameworkCommand = `powershell -ExecutionPolicy Bypass -Command "& { Add-Type -AssemblyName 'System.IO.Compression.FileSystem'; [System.IO.Compression.ZipFile]::CreateFromDirectory('${frameworkUploadDir.replace(/'/g, "''")}', '${frameworkZip.replace(/'/g, "''")}', [System.IO.Compression.CompressionLevel]::Optimal, $false) }"`;
execSync(psFrameworkCommand, { stdio: 'inherit' });
console.log('✔ Created: hostinger-framework-deployment.zip');

console.log('\n' + '─'.repeat(60));
console.log('🎉 BOTH HOSTINGER PACKAGES ARE READY:');
console.log('─'.repeat(60));
console.log('\nOPTION 1: If using Hostinger Framework / Node.js Deployment (The screen in your screenshot):');
console.log('  -> Upload file: hostinger-framework-deployment.zip');
console.log('  -> Framework detected: Vite / React');
console.log('  -> Build Command: npm run build');
console.log('  -> Output Directory: dist');
console.log('\nOPTION 2: If using Hostinger File Manager (public_html):');
console.log('  -> Upload file: hostinger-public_html.zip');
console.log('  -> Extract directly into the public_html folder.');
console.log('─'.repeat(60) + '\n');
