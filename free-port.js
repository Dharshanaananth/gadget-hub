import { execSync } from 'child_process';
import { platform } from 'os';

const port = process.argv[2] || '8080';

function freePortOnWindows() {
  try {
    const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    const pids = new Set();

    output.split('\n').forEach((line) => {
      if (!line.includes('LISTENING')) return;
      const pid = line.trim().split(/\s+/).pop();
      if (pid && pid !== '0') pids.add(pid);
    });

    pids.forEach((pid) => {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
        console.log(`Freed port ${port} (PID ${pid})`);
      } catch {
        /* already stopped */
      }
    });
  } catch {
    /* port already free */
  }
}

function freePortOnUnix() {
  try {
    execSync(`lsof -ti:${port} | xargs kill -9`, { stdio: 'ignore', shell: true });
    console.log(`Freed port ${port}`);
  } catch {
    /* port already free */
  }
}

if (platform() === 'win32') {
  freePortOnWindows();
} else {
  freePortOnUnix();
}
