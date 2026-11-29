import test from 'node:test';import assert from 'node:assert/strict';import {predictDifficulty,benchmarkInference} from '../www/services/predictive-engine.js';
test('GBDT promotes high-comfort performance and eases frustration',()=>{assert.equal(predictDifficulty({accuracy:.96,latencyRatio:.8,sessions:5,completionMs:12000,jitter:.05}).decision,'PROMOTE');assert.equal(predictDifficulty({accuracy:.35,latencyRatio:1.8,sessions:5,completionMs:90000,errorStreak:4,jitter:.6}).decision,'EASE');});
test('inference p95 remains below 5ms on reference runner',()=>{const b=benchmarkInference(3000);assert.ok(b.p95Ms<5,`p95=${b.p95Ms}`);});
test('model declares a wellness-only ethical boundary',()=>{assert.equal(predictDifficulty({}).boundary,'wellness-adaptation-only');});
