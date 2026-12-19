// Rust — std only: rustc example.rs && ./example
use std::io::Write; use std::process::{Command,Stdio};
fn main(){
 let mut child=Command::new("node").arg("../mcp/server.js").stdin(Stdio::piped()).stdout(Stdio::piped()).spawn().unwrap();
 child.stdin.take().unwrap().write_all(b"{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}\n").unwrap();
 let out=child.wait_with_output().unwrap();
 println!("{}",String::from_utf8_lossy(&out.stdout));
}
