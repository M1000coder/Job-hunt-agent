// Swift: swift example.swift
import Foundation
let p = Process(); p.executableURL = URL(fileURLWithPath: "/usr/bin/env")
p.arguments = ["node", "../mcp/server.js"]
let input = Pipe(), output = Pipe(); p.standardInput = input; p.standardOutput = output
try p.run()
input.fileHandleForWriting.write(Data(("{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}" + "\n").utf8))
try input.fileHandleForWriting.close()
print(String(data: output.fileHandleForReading.readDataToEndOfFile(), encoding: .utf8) ?? "")
