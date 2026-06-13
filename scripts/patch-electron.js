// Patches node_modules/electron/index.js to fix pnpm hoisting issue.
// When running inside Electron, require('electron') should return the built-in API,
// not the npm package's path string.
const fs = require('fs');
const path = require('path');

const electronIndex = path.join(__dirname, '..', 'node_modules', 'electron', 'index.js');

if (fs.existsSync(electronIndex)) {
  const content = fs.readFileSync(electronIndex, 'utf8');
  const patched = `const fs = require('fs');
const path = require('path');

// If running inside Electron, return the built-in module
if (process.versions && process.versions.electron) {
  module.exports = require(path.join(path.dirname(require.resolve('electron/package.json')), 'dist', 'electron'));
} else {
${content.split('\n').map(l => '  ' + l).join('\n')}
}`;
  fs.writeFileSync(electronIndex, patched);
  console.log('Patched electron/index.js for pnpm compatibility');
}
