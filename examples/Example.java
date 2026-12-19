// Java 11+ — javac Example.java && java Example
import java.io.*;
public class Example {
  public static void main(String[] a) throws Exception {
    Process p = new ProcessBuilder("node","../mcp/server.js").start();
    try (var w = new BufferedWriter(new OutputStreamWriter(p.getOutputStream()))) {
      w.write("{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"rank_jobs_exact\",\"arguments\":{\"profile\":{\"titles\":[\"video editor\"],\"skills\":[\"Premiere\"]},\"jobs\":[{\"title\":\"Video Editor\",\"company\":\"Studio\",\"description\":\"Premiere remote\"}]}}}"); w.newLine();
    }
    System.out.println(new String(p.getInputStream().readAllBytes()));
  }
}
