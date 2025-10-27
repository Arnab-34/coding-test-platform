// Test script to verify Judge0 API configuration
require('dotenv').config({ path: '.env.local' });
const axios = require('axios');

const JUDGE0_API_URL = process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY;
const JUDGE0_API_HOST = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';

console.log('🔍 Testing Judge0 Configuration...\n');

console.log('Configuration:');
console.log(`  API URL: ${JUDGE0_API_URL}`);
console.log(`  API Key: ${JUDGE0_API_KEY ? '✓ Set' : '✗ Not Set'}`);
console.log(`  API Host: ${JUDGE0_API_HOST}`);
console.log();

if (!JUDGE0_API_KEY) {
  console.error('❌ ERROR: JUDGE0_API_KEY is not set in .env.local');
  console.log('\nPlease add your Judge0 API key to .env.local');
  console.log('Get one from: https://rapidapi.com/judge0-official/api/judge0-ce');
  process.exit(1);
}

const isRapidAPI = JUDGE0_API_URL.includes('rapidapi.com');

// Test with a simple "Hello World" program
const testCode = `
console.log("Hello from Judge0!");
`.trim();

async function testJudge0() {
  try {
    console.log('📤 Submitting test code...');

    // Submit code
    const headers = isRapidAPI
      ? {
          'X-RapidAPI-Key': JUDGE0_API_KEY,
          'X-RapidAPI-Host': JUDGE0_API_HOST,
          'Content-Type': 'application/json',
        }
      : {
          'Content-Type': 'application/json',
        };

    const submissionResponse = await axios.post(
      `${JUDGE0_API_URL}/submissions?base64_encoded=true&wait=false`,
      {
        source_code: Buffer.from(testCode).toString('base64'),
        language_id: 63, // JavaScript (Node.js)
      },
      { headers }
    );

    const token = submissionResponse.data.token;
    console.log(`✓ Submission successful! Token: ${token}`);

    // Wait a bit
    console.log('⏳ Waiting for execution...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Get result
    const resultResponse = await axios.get(
      `${JUDGE0_API_URL}/submissions/${token}?base64_encoded=true`,
      { headers }
    );

    const result = resultResponse.data;
    console.log('\n✅ Test Successful!\n');
    console.log('Result:');
    console.log(`  Status: ${result.status.description}`);

    if (result.stdout) {
      const output = Buffer.from(result.stdout, 'base64').toString('utf-8');
      console.log(`  Output: ${output.trim()}`);
    }

    if (result.stderr) {
      const stderr = Buffer.from(result.stderr, 'base64').toString('utf-8');
      console.log(`  Error: ${stderr.trim()}`);
    }

    console.log('\n🎉 Judge0 is configured correctly!');
    console.log('You can now execute code in your application.');

  } catch (error) {
    console.error('\n❌ Test Failed!\n');

    if (error.response) {
      console.error('API Response Error:');
      console.error(`  Status: ${error.response.status}`);
      console.error(`  Message: ${JSON.stringify(error.response.data, null, 2)}`);

      if (error.response.status === 401 || error.response.status === 403) {
        console.log('\n💡 This looks like an authentication issue.');
        console.log('Please check:');
        console.log('  1. Your JUDGE0_API_KEY is correct');
        console.log('  2. Your RapidAPI subscription is active');
        console.log('  3. You have available requests in your quota');
      }
    } else if (error.request) {
      console.error('Network Error:');
      console.error('  No response received from Judge0 API');
      console.error('  Check your internet connection and API URL');
    } else {
      console.error('Error:', error.message);
    }

    process.exit(1);
  }
}

testJudge0();
