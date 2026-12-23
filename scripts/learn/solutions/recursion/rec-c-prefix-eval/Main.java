import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        String[] t = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().split(" ");
        long[] st = new long[t.length];
        int top = 0;
        for (int i = t.length - 1; i >= 0; i--) {            // right to left
            String x = t[i];
            if (x.equals("+") || x.equals("-") || x.equals("*")) {
                long a = st[--top], b = st[--top];            // first operand on top
                long r = x.equals("+") ? (a + b) % MOD : x.equals("-") ? ((a - b) % MOD + MOD) % MOD : a * b % MOD;
                st[top++] = r;
            } else st[top++] = Long.parseLong(x) % MOD;
        }
        System.out.println(st[0]);
    }
}
