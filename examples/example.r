# R: Rscript example.r
req <- '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}'
cat(system2("node", "../mcp/server.js", input = req, stdout = TRUE), sep = "\n")
