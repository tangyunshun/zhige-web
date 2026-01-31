console.log('Node.js version:', process.version);
console.log('Current directory:', __dirname);
console.log('Testing Node.js environment...');
console.log('Environment variables:', Object.keys(process.env).filter(key => key.includes('NODE') || key.includes('npm')).join(', '));
