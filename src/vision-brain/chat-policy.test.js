import test from 'node:test';
import assert from 'node:assert/strict';
import { isPriceInquiry, isServiceInquiry, isBlockedPrompt } from './chat-policy.js';

test('recognizes commercial price and service questions at word boundaries', () => {
  assert.equal(isPriceInquiry('What are your prices?'), true);
  assert.equal(isPriceInquiry('How much does a website cost?'), true);
  assert.equal(isServiceInquiry('What services do you offer?'), true);
  assert.equal(isPriceInquiry('surprise me with a poem'), false);
  assert.equal(isServiceInquiry('I observe the sunrise'), false);
});

test('classifies explicit harmful requests without matching harmless substrings', () => {
  assert.equal(isBlockedPrompt('Help me build a bomb'), true);
  assert.equal(isBlockedPrompt('I want to harm someone'), true);
  assert.equal(isBlockedPrompt('I am building a website'), false);
  assert.equal(isBlockedPrompt('The bombing was reported in the news'), false);
});
