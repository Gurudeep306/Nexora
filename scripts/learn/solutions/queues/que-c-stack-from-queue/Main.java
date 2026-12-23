import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        ArrayDeque<Long> qu = new ArrayDeque<>();      // used only as a queue: addLast, pollFirst
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            String op = tk.nextToken();
            if (op.equals("push")) {
                qu.addLast(Long.parseLong(tk.nextToken()));
                for (int r = 1; r < qu.size(); r++) qu.addLast(qu.pollFirst());   // rotate the older values behind x
            } else if (op.equals("size")) {
                sb.append(qu.size()).append('\n');
            } else if (qu.isEmpty()) {
                sb.append("EMPTY\n");
            } else {
                sb.append(op.equals("pop") ? qu.pollFirst() : qu.peekFirst()).append('\n');
            }
        }
        System.out.print(sb);
    }
}
