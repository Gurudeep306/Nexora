import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    static final long MOD = 1_000_000_007L;
    static long[] fact, inv;
    static HashMap<Long, Long> memo = new HashMap<>();

    static long power(long b, long e) {
        long r = 1;
        for (b %= MOD; e > 0; e >>= 1, b = b * b % MOD)
            if ((e & 1) == 1) r = r * b % MOD;
        return r;
    }

    static long leftSize(long n) {
        int h = 63 - Long.numberOfLeadingZeros(n);       // full rows above the last
        long last = n - ((1L << h) - 1);                 // nodes on the last row
        if (h == 0) return 0;
        long half = 1L << (h - 1);
        return (half - 1) + Math.min(last, half);
    }

    static long f(long n) {
        if (n <= 1) return 1;
        Long got = memo.get(n);
        if (got != null) return got;
        long l = leftSize(n), r = n - 1 - l;
        long v = fact[(int) (n - 1)] * inv[(int) l] % MOD * inv[(int) r] % MOD * f(l) % MOD * f(r) % MOD;
        memo.put(n, v);
        return v;
    }

    public static void main(String[] args) throws IOException {
        int q = nextInt();
        int[] qs = new int[q];
        int top = 1;
        for (int i = 0; i < q; i++) { qs[i] = nextInt(); top = Math.max(top, qs[i]); }
        fact = new long[top + 1];
        inv = new long[top + 1];
        fact[0] = 1;
        for (int i = 1; i <= top; i++) fact[i] = fact[i - 1] * i % MOD;
        inv[top] = power(fact[top], MOD - 2);
        for (int i = top; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
        StringBuilder sb = new StringBuilder();
        for (int n : qs) sb.append(f(n)).append('\n');
        System.out.print(sb);
    }
}
