# Python 3 — stdlib only
import subprocess, json
req = '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}'
p = subprocess.Popen(["node","../mcp/server.js"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
out,_ = p.communicate(req+"\n", timeout=10)
print(json.dumps(json.loads(out), indent=2, ensure_ascii=False))
