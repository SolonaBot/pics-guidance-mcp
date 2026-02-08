import { spawn } from 'child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

async function testPicsGuidance() {
  console.log('Starting PIC/S Guidance MCP test...');

  // Start the server
  const serverProcess = spawn('node', ['dist/index.js'], {
    cwd: process.cwd(),
    stdio: ['pipe', 'pipe', 'pipe']
  });

  // Create MCP client
  const transport = new StdioClientTransport(serverProcess.stdout, serverProcess.stdin);
  const client = new Client(
    {
      name: 'pics-guidance-test',
      version: '1.0.0',
    },
    {
      capabilities: {},
    }
  );

  await client.connect(transport);

  try {
    // Test list_pics_guidance_documents
    console.log('Testing list_pics_guidance_documents...');
    const listResult = await client.request(
      { method: 'tools/call', params: { name: 'list_pics_guidance_documents', arguments: {} } },
      { timeout: 30000 }
    );
    const documents = JSON.parse(listResult.content[0].text);
    console.log(`Found ${documents.count} documents`);

    // Test get_pics_guidance_text with first document
    const firstDoc = documents.documents[0];
    console.log(`Testing get_pics_guidance_text with ${firstDoc.id}...`);
    const textResult = await client.request(
      { method: 'tools/call', params: { name: 'get_pics_guidance_text', arguments: { id: firstDoc.id } } },
      { timeout: 60000 }
    );
    const docData = JSON.parse(textResult.content[0].text);
    console.log(`Retrieved document: ${docData.title}, ${docData.pages} pages, ${docData.textLength} chars`);

    // Test section extraction
    console.log(`Testing section extraction with section "1"...`);
    const sectionResult = await client.request(
      { method: 'tools/call', params: { name: 'get_pics_guidance_text', arguments: { id: firstDoc.id, section: '1' } } },
      { timeout: 60000 }
    );
    const sectionData = JSON.parse(sectionResult.content[0].text);
    console.log(`Section extraction result: ${sectionData.section}, ${sectionData.textLength} chars`);

    console.log('All tests completed successfully!');

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await client.close();
    serverProcess.kill();
  }
}

testPicsGuidance().catch(console.error);