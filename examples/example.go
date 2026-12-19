// Go — stdlib only: go run example.go
package main
import ("fmt";"os/exec";"strings")
func main(){
 cmd:=exec.Command("node","../mcp/server.js")
 cmd.Stdin=strings.NewReader(`{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"rank_jobs_exact","arguments":{"profile":{"titles":["video editor"],"skills":["Premiere"]},"jobs":[{"title":"Video Editor","company":"Studio","description":"Premiere remote"}]}}}`+"\n")
 out,err:=cmd.Output(); if err!=nil{panic(err)}
 fmt.Println(string(out))
}
