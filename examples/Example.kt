// Kotlin/JVM: kotlinc Example.kt -include-runtime -d ex.jar && java -jar ex.jar
import java.io.*
fun main() {
  val p = ProcessBuilder("node", "../mcp/server.js").start()
  p.outputStream.bufferedWriter().use { it.write("{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"rank_jobs_exact\",\"arguments\":{\"profile\":{\"titles\":[\"video editor\"],\"skills\":[\"Premiere\"]},\"jobs\":[{\"title\":\"Video Editor\",\"company\":\"Studio\",\"description\":\"Premiere remote\"}]}}}"); it.newLine() }
  println(p.inputStream.readBytes().decodeToString())
}
