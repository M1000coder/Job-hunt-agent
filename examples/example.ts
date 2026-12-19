// TypeScript (run with tsx/ts-node or compile) — same MCP stdio call
import { spawn } from 'child_process';
const p = spawn('node', ['../mcp/server.js']);
p.stdout.on('data', (d: Buffer) => { console.log(d.toString()); p.kill(); });
p.stdin.write('{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}' + '\n');
