#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function checkJsSyntax() {
  const jsFiles = [
    'js/audio.js',
    'js/levels.js',
    'js/abacus.js',
    'js/game.js'
  ];
  for (const rel of jsFiles) {
    execFileSync(process.execPath, ['-c', path.join(ROOT, rel)], { stdio: 'pipe' });
  }
  console.log(`PASS: Syntax check passed for ${jsFiles.length} JS files.`);
}

function checkLevelsAndChallenges() {
  const ctx = { window: {} };
  const code = fs.readFileSync(path.join(ROOT, 'js/levels.js'), 'utf8');
  vm.runInNewContext(code, ctx);
  const levels = ctx.window.CompassLevels;

  assert.ok(Array.isArray(levels), 'CompassLevels must be an array');
  assert.strictEqual(levels.length, 10, 'Expected exactly 10 levels');

  const seenIds = new Set();
  for (let i = 0; i < levels.length; i++) {
    const lvl = levels[i];
    assert.strictEqual(lvl.id, i + 1, `Level index ${i} should have id ${i + 1}`);
    assert.ok(lvl.columns === 3 || lvl.columns === 4, `Level ${lvl.id} columns must be 3 or 4`);
    assert.ok(lvl.timeLimit >= 60, `Level ${lvl.id} timeLimit should be >= 60`);
    assert.ok(Array.isArray(lvl.challenges) && lvl.challenges.length === 2, `Level ${lvl.id} must have 2 challenges`);

    const maxVal = Math.pow(10, lvl.columns) - 1;
    for (const ch of lvl.challenges) {
      assert.ok(!seenIds.has(ch.globalId), `Duplicate globalId ${ch.globalId}`);
      seenIds.add(ch.globalId);
      assert.ok(ch.targetTotal >= 0 && ch.targetTotal <= maxVal, `Challenge ${ch.globalId} targetTotal out of bounds`);
      assert.strictEqual(ch.azimuthTarget, ((ch.targetTotal % 360) + 360) % 360, `Challenge ${ch.globalId} azimuth mismatch`);

      if (ch.mode === 'columns') {
        assert.ok(Array.isArray(ch.targetColumns) && ch.targetColumns.length === lvl.columns, `Challenge ${ch.globalId} targetColumns length mismatch`);
        const sum = ch.targetColumns.reduce((acc, d, idx) => {
          assert.ok(Number.isInteger(d) && d >= 0 && d <= 9, `Invalid digit in challenge ${ch.globalId}`);
          return acc + d * Math.pow(10, lvl.columns - 1 - idx);
        }, 0);
        assert.strictEqual(sum, ch.targetTotal, `Challenge ${ch.globalId} column sum != targetTotal`);
      }
    }
  }

  assert.strictEqual(seenIds.size, 20, 'Expected 20 unique challenges');
  console.log('PASS: All 10 levels and 20 challenges verified.');
}

function checkHtmlStructure() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const requiredIds = [
    'screen-home',
    'screen-instructions',
    'screen-levels',
    'screen-game',
    'abacus-rig',
    'pressure-gauge-svg',
    'azimuth-compass-svg',
    'modal-briefing',
    'modal-pause',
    'modal-fail',
    'modal-level-complete',
    'modal-victory'
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes(`id="${id}"`), `Missing required element #${id} in index.html`);
  }
  console.log(`PASS: All ${requiredIds.length} required DOM landmarks verified in index.html.`);
}

checkJsSyntax();
checkLevelsAndChallenges();
checkHtmlStructure();
