/**
 * Test script to verify Ollama connectivity
 * Run with: node test-ollama.js
 */

const axios = require('axios');

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const MODEL = 'llama3.1:8b';

async function testOllama() {
    console.log('🔍 Testing Ollama Connection...\n');
    console.log('📍 URL:', OLLAMA_URL);
    console.log('🤖 Model:', MODEL);
    console.log('─'.repeat(50));

    try {
        console.log('\n⏳ Sending test request to Ollama...');

        const response = await axios.post(
            OLLAMA_URL,
            {
                model: MODEL,
                prompt: 'Say "Hello, Ollama is working!" and nothing else.',
                stream: false,
            },
            {
                headers: { 'Content-Type': 'application/json' },
                timeout: 30000, // 30 second timeout
            }
        );

        console.log('\n✅ SUCCESS! Ollama is responding!\n');
        console.log('📨 Response:', response.data.response);
        console.log('\n✨ Ollama is properly configured and working!');
        console.log('✨ Your AI service should work correctly.');

        return true;
    } catch (error) {
        console.log('\n❌ FAILED! Could not connect to Ollama\n');

        if (error.code === 'ECONNREFUSED') {
            console.log('🔴 Connection Refused - Ollama is not running');
            console.log('\n📋 To fix this:');
            console.log('   1. Install Ollama from: https://ollama.ai');
            console.log('   2. Start Ollama service');
            console.log('   3. Run: ollama pull llama3.1:8b');
            console.log('   4. Verify with: ollama list');
        } else if (error.code === 'ETIMEDOUT') {
            console.log('⏱️  Request Timed Out - Ollama is too slow or stuck');
            console.log('\n📋 To fix this:');
            console.log('   1. Restart Ollama service');
            console.log('   2. Check system resources (CPU/RAM)');
        } else if (error.response) {
            console.log('⚠️  Ollama responded with error:', error.response.status);
            console.log('   Message:', error.response.data);

            if (error.response.status === 404) {
                console.log('\n📋 Model not found. Run:');
                console.log('   ollama pull llama3.1:8b');
            }
        } else {
            console.log('❓ Unknown error:', error.message);
        }

        console.log('\n⚠️  Your application will fall back to simulation mode.');
        return false;
    }
}

// Run the test
testOllama()
    .then((success) => {
        process.exit(success ? 0 : 1);
    })
    .catch((error) => {
        console.error('💥 Unexpected error:', error);
        process.exit(1);
    });
