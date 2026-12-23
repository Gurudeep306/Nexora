import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int k = Integer.parseInt(tk.nextToken()), q = Integer.parseInt(tk.nextToken());
        long[] a = new long[k];
        int head = 0, size = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            tk = new StringTokenizer(br.readLine());
            String op = tk.nextToken();
            if (op.equals("enqueue")) {
                long x = Long.parseLong(tk.nextToken());
                if (size == k) sb.append("FULL\n");
                else a[(head + size++) % k] = x;          // next free cell, wrapping round
            } else if (size == 0) {
                sb.append("EMPTY\n");
            } else if (op.equals("dequeue")) {
                sb.append(a[head]).append('\n');
                head = (head + 1) % k;
                size--;
            } else if (op.equals("front")) {
                sb.append(a[head]).append('\n');
            } else {
                sb.append(a[(head + size - 1) % k]).append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
