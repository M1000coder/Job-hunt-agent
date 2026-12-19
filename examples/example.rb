# Ruby: ruby example.rb
require "open3"
req = '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}'
out, _err, _st = Open3.capture3("node", "../mcp/server.js", stdin_data: req + "\n")
puts out
