// Dart: dart example.dart
import "dart:io"; import "dart:convert";
Future<void> main() async {
  final p = await Process.start("node", ["../mcp/server.js"]);
  p.stdin.writeln('{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}'); await p.stdin.close();
  await for (final line in p.stdout.transform(utf8.decoder)) { print(line); }
}
