#!/usr/bin/env node
/**
 * skylily-diff v1.0.0
 * Colorful diff viewer
 */

import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';

const c = { reset: '\x1b[0m', bright: '\x1b[1m', dim: '\x1b[2m', red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', cyan: '\x1b[36m', magenta: '\x1b[35m', bgRed: '\x1b[41m', bgGreen: '\x1b[42m' };

function gitDiff(staged: boolean): void {
  console.log(`\n${c.bright}${c.magenta}📝 sky-diff${c.reset} ${staged ? '(staged)' : '(unstaged)'}\n`);
  
  try {
    const cmd = staged ? 'git diff --cached --stat' : 'git diff --stat';
    const stat = execSync(cmd, { encoding: 'utf8' });
    
    if (!stat.trim()) {
      console.log(`${c.dim}No changes${c.reset}\n`);
      return;
    }
    
    // Colorize stat output
    for (const line of stat.split('\n')) {
      if (line.includes('|')) {
        const [file, changes] = line.split('|');
        const colored = changes?.replace(/\+/g, `${c.green}+${c.reset}`).replace(/-/g, `${c.red}-${c.reset}`);
        console.log(`  ${c.cyan}${file.trim()}${c.reset} | ${colored}`);
      } else if (line.includes('changed')) {
        console.log(`\n  ${c.dim}${line}${c.reset}`);
      }
    }
    
    // Show detailed diff
    const diff = execSync(staged ? 'git diff --cached' : 'git diff', { encoding: 'utf8' });
    console.log('');
    
    for (const line of diff.split('\n')) {
      if (line.startsWith('+++') || line.startsWith('---')) {
        console.log(`${c.bright}${line}${c.reset}`);
      } else if (line.startsWith('+')) {
        console.log(`${c.green}${line}${c.reset}`);
      } else if (line.startsWith('-')) {
        console.log(`${c.red}${line}${c.reset}`);
      } else if (line.startsWith('@@')) {
        console.log(`${c.cyan}${line}${c.reset}`);
      } else if (line.startsWith('diff')) {
        console.log(`\n${c.bright}${c.magenta}${line}${c.reset}`);
      } else {
        console.log(line);
      }
    }
  } catch (e) {
    console.log(`${c.yellow}Not a git repository${c.reset}\n`);
  }
}

function fileDiff(file1: string, file2: string): void {
  if (!existsSync(file1) || !existsSync(file2)) {
    console.log(`${c.red}File not found${c.reset}`);
    process.exit(1);
  }
  
  console.log(`\n${c.bright}${c.magenta}📝 sky-diff${c.reset}`);
  console.log(`${c.dim}${file1} ↔ ${file2}${c.reset}\n`);
  
  try {
    const diff = execSync(`diff -u "${file1}" "${file2}"`, { encoding: 'utf8' });
    console.log(diff);
  } catch (e: any) {
    const diff = e.stdout || '';
    for (const line of diff.split('\n')) {
      if (line.startsWith('+')) console.log(`${c.green}${line}${c.reset}`);
      else if (line.startsWith('-')) console.log(`${c.red}${line}${c.reset}`);
      else if (line.startsWith('@@')) console.log(`${c.cyan}${line}${c.reset}`);
      else console.log(line);
    }
  }
}

const args = process.argv.slice(2);
if (args.includes('--version') || args.includes('-V')) { console.log('sky-diff v1.0.0'); process.exit(0); }
if (args.includes('--help') || args.includes('-h')) {
  console.log(`\n${c.magenta}📝 sky-diff${c.reset}\n\nUsage:\n  sky-diff              Git diff (unstaged)\n  sky-diff --staged     Git diff (staged)\n  sky-diff <f1> <f2>    Compare files\n`);
  process.exit(0);
}

if (args.length === 2 && !args[0].startsWith('-')) {
  fileDiff(args[0], args[1]);
} else {
  gitDiff(args.includes('--staged') || args.includes('-s'));
}
