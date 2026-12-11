const { readFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const defaultReport = path.join(root, 'coverage/coverage-summary.json');
const report = readFileSync(process.argv[2] || defaultReport, 'utf8');
const summary = JSON.parse(report);
const criticalGroups = {
  'Authentication and protected storage': [
    /^src\/features\/auth\//,
    /^src\/infrastructure\/auth\//,
    /^src\/navigation\/AuthForm\.tsx$/,
  ],
  'Favourites and scoped persistence': [
    /^src\/features\/favourites\//,
    /^src\/infrastructure\/storage\/academicFavourites\.ts$/,
  ],
  'Discovery, query ownership and recovery': [
    /^src\/features\/discovery\//,
    /^src\/shared\/contracts\//,
    /^src\/navigation\/(DetailsRoute\.tsx|HomeRoute\.tsx|discoveryRecovery\.ts|routes\.ts|useRetryWait\.ts)$/,
  ],
  'Build and session boundaries': [
    /^src\/config\//,
    /^src\/app\/(bootstrap\/AppShell\.tsx|composition\/academic\.tsx|store\.ts)$/,
    /^src\/navigation\/RootNavigator\.tsx$/,
  ],
};

const files = Object.entries(summary).filter(([file]) => file !== 'total');
const critical = { covered: 0, total: 0 };

function print(label, { covered, total }) {
  if (!total) throw new Error(`No executable lines for ${label}`);
  const percent = ((covered / total) * 100).toFixed(2);
  process.stdout.write(`${label}: ${covered}/${total} lines (${percent}%)\n`);
}

print('Overall', summary.total.lines);
for (const [label, patterns] of Object.entries(criticalGroups)) {
  const group = { covered: 0, total: 0 };
  for (const [file, { lines }] of files) {
    const relative = path.relative(root, file).split(path.sep).join('/');
    if (!patterns.some(pattern => pattern.test(relative))) continue;
    group.covered += lines.covered;
    group.total += lines.total;
  }
  print(label, group);
  critical.covered += group.covered;
  critical.total += group.total;
}
print('Critical total', critical);
