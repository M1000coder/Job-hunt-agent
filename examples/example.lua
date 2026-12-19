-- Lua: lua example.lua
local req = '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}'
local f = io.popen("printf '%s\\n' '" .. req .. "' | node ../mcp/server.js")
print(f:read("*a")); f:close()
