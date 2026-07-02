import { spawn } from 'child_process';

console.log("==================================================");
console.log("🚀 HomeworkHelper: Starting Streamlit Bridge...");
console.log("==================================================");

// Step 1: Install Python dependencies from requirements.txt
console.log("📦 Installing Python dependencies from requirements.txt...");
const pip = spawn('pip3', ['install', '--break-system-packages', '--no-cache-dir', '-r', 'requirements.txt']);

pip.stdout.on('data', (data) => {
  process.stdout.write(data);
});

pip.stderr.on('data', (data) => {
  process.stderr.write(data);
});

pip.on('close', (code) => {
  if (code !== 0) {
    console.error(`⚠️ Pip install failed with exit code ${code}. Attempting to launch Streamlit anyway...`);
  } else {
    console.log("✅ Python dependencies successfully installed!");
  }

  // Step 2: Spawn the Streamlit process on port 3000
  console.log("📡 Starting Streamlit server on port 3000...");
  const streamlit = spawn('streamlit', [
    'run', 
    'app.py', 
    '--server.port', '3000', 
    '--server.address', '0.0.0.0',
    '--server.headless', 'true',
    '--server.enableCORS', 'false',
    '--server.enableXsrfProtection', 'false',
    '--browser.gatherUsageStats', 'false'
  ]);

  streamlit.stdout.on('data', (data) => {
    process.stdout.write(data);
  });

  streamlit.stderr.on('data', (data) => {
    process.stderr.write(data);
  });

  streamlit.on('close', (stCode) => {
    console.log(`🔴 Streamlit server process exited with code ${stCode}`);
  });
});
