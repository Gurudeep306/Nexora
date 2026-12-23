import java.io.*;
import java.util.*;

public class Main {
    static int n;
    static boolean ok(long a) { return 1 <= a && a <= n; }

    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int p = 0;
        n = Integer.parseInt(t[p++]);
        long[] bal = new long[n + 2];
        for (int i = 1; i <= n; i++) bal[i] = Long.parseLong(t[p++]);
        int q = Integer.parseInt(t[p++]);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            boolean r;
            if (op.equals("deposit")) {
                int a = Integer.parseInt(t[p++]); long x = Long.parseLong(t[p++]);
                r = ok(a);
                if (r) bal[a] += x;
            } else if (op.equals("withdraw")) {
                int a = Integer.parseInt(t[p++]); long x = Long.parseLong(t[p++]);
                r = ok(a) && bal[a] >= x;
                if (r) bal[a] -= x;
            } else {
                int a = Integer.parseInt(t[p++]), b = Integer.parseInt(t[p++]); long x = Long.parseLong(t[p++]);
                r = ok(a) && ok(b) && bal[a] >= x;   // check everything first
                if (r) { bal[a] -= x; bal[b] += x; }
            }
            sb.append(r ? "true\n" : "false\n");
        }
        System.out.print(sb);
    }
}
