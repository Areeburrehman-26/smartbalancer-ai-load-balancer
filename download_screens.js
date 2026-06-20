const fs = require('fs');
const https = require('https');
const path = require('path');

const screens = [
  { name: 'control_center.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2RhNjkyYTI5ZjVhZDQxZmY4MzA4MDliMzM3OWVhMDQzEgsSBxDOjenC5BIYAZIBIwoKcHJvamVjdF9pZBIVQhM5NzkzODM5NzQ2MzU1MDA2MTky&filename=&opi=89354086' },
  { name: 'traffic_flow.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzVhZjVlY2M3ODA5ZDQyMzk4YWZkYWVhMGYzN2JhNjFjEgsSBxDOjenC5BIYAZIBIwoKcHJvamVjdF9pZBIVQhM5NzkzODM5NzQ2MzU1MDA2MTky&filename=&opi=89354086' },
  { name: 'simulations.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzQ0YWUxZDUwNGI2ZDQxNGY5NzdlYmQ1ZmMxZTExZTQyEgsSBxDOjenC5BIYAZIBIwoKcHJvamVjdF9pZBIVQhM5NzkzODM5NzQ2MzU1MDA2MTky&filename=&opi=89354086' },
  { name: 'system_logs.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzNjZTk4OWFiNDVlZjRjZTE5NTU3MmQxODk4YTdjMGU2EgsSBxDOjenC5BIYAZIBIwoKcHJvamVjdF9pZBIVQhM5NzkzODM5NzQ2MzU1MDA2MTky&filename=&opi=89354086' },
  { name: 'ai_insights.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzVhNWVmNjk4YWM2NTQ2ZDE5ODY2Mzk3Y2FiZGZiMjFkEgsSBxDOjenC5BIYAZIBIwoKcHJvamVjdF9pZBIVQhM5NzkzODM5NzQ2MzU1MDA2MTky&filename=&opi=89354086' }
];

const scratchDir = path.join(__dirname, 'scratch');
if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir);

screens.forEach(screen => {
  const dest = path.join(scratchDir, screen.name);
  const file = fs.createWriteStream(dest);
  https.get(screen.url, response => {
    response.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log(`Downloaded ${screen.name}`);
    });
  }).on('error', err => {
    fs.unlink(dest, () => {});
    console.error(`Error downloading ${screen.name}: ${err.message}`);
  });
});
