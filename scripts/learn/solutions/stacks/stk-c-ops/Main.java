import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        long[] st = new long[q];
        int top = 0;                       // number of values on the stack
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            String op = tk.nextToken();
            if (op.equals("push")) {
                st[top++] = Long.parseLong(tk.nextToken());
            } else if (op.equals("pop")) {
                if (top == 0) sb.append("EMPTY\n");
                else sb.append(st[--top]).append('\n');
            } else if (op.equals("top")) {
                if (top == 0) sb.append("EMPTY\n");
                else sb.append(st[top - 1]).append('\n');
            } else {
                sb.append(top).append('\n');
            }
        }
        System.out.print(sb);
    }
}
