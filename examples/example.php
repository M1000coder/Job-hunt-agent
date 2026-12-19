<?php // PHP CLI: php example.php
$req = '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}';
$p = proc_open(['node','../mcp/server.js'], [0=>['pipe','r'],1=>['pipe','w']], $pipes);
fwrite($pipes[0], $req."\n"); fclose($pipes[0]);
echo stream_get_contents($pipes[1]);
