import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        long[] val = new long[q], mn = new long[q];
        int top = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            String op = tk.nextToken();
            if (op.equals("push")) {
                long x = Long.parseLong(tk.nextToken());
                val[top] = x;
                mn[top] = top == 0 ? x : Math.min(x, mn[top - 1]);
                top++;
            } else if (op.equals("pop")) {
                if (top == 0) sb.append("EMPTY\n"); else top--;
            } else if (op.equals("top")) {
                if (top == 0) sb.append("EMPTY\n"); else sb.append(val[top - 1]).append('\n');
            } else {
                if (top == 0) sb.append("EMPTY\n"); else sb.append(mn[top - 1]).append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb.toString());
    }
}
