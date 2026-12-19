# Julia: julia example.jl
req = "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"rank_jobs_exact\",\"arguments\":{\"profile\":{\"titles\":[\"video editor\"],\"skills\":[\"Premiere\"]},\"jobs\":[{\"title\":\"Video Editor\",\"company\":\"Studio\",\"description\":\"Premiere remote\"}]}}}"
println(read(pipeline(`node ../mcp/server.js`, stdin=IOBuffer(req*"\n")), String))
