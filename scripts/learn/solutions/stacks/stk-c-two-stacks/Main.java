import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(tk.nextToken()), q = Integer.parseInt(tk.nextToken());
        long[] a = new long[n];
        int t1 = -1, t2 = n;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            tk = new StringTokenizer(br.readLine());
            String op = tk.nextToken();
            int k = Integer.parseInt(tk.nextToken());
            if (op.equals("push")) {
                long x = Long.parseLong(tk.nextToken());
                if (t1 + 1 == t2) sb.append("FULL\n");
                else if (k == 1) a[++t1] = x;
                else a[--t2] = x;
            } else if (k == 1) {
                if (t1 < 0) sb.append("EMPTY\n"); else sb.append(a[t1--]).append('\n');
            } else {
                if (t2 >= n) sb.append("EMPTY\n"); else sb.append(a[t2++]).append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb.toString());
    }
}
