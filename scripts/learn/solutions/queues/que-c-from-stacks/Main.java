import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        ArrayDeque<Long> in = new ArrayDeque<>(), out = new ArrayDeque<>();   // used only as stacks
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            String op = tk.nextToken();
            if (op.equals("enqueue")) {
                in.push(Long.parseLong(tk.nextToken()));
            } else if (op.equals("size")) {
                sb.append(in.size() + out.size()).append('\n');
            } else {
                if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());    // pour
                if (out.isEmpty()) { sb.append("EMPTY\n"); continue; }
                sb.append(op.equals("dequeue") ? out.pop() : out.peek()).append('\n');
            }
        }
        System.out.print(sb);
    }
}
