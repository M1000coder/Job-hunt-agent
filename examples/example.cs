// C# — dotnet script / console project
using System; using System.Diagnostics; using System.IO;
var psi = new ProcessStartInfo("node","../mcp/server.js"){RedirectStandardInput=true,RedirectStandardOutput=true};
using var p = Process.Start(psi)!;
p.StandardInput.WriteLine(@"{""jsonrpc"":""2.0"",""id"":1,""method"":""tools/call"",""params"":{""name"":""rank_jobs_exact"",""arguments"":{""profile"":{""titles"":[""video editor""],""skills"":[""Premiere""]},""jobs"":[{""title"":""Video Editor"",""company"":""Studio"",""description"":""Premiere remote""}]}}}");
p.StandardInput.Close();
Console.WriteLine(p.StandardOutput.ReadToEnd());
