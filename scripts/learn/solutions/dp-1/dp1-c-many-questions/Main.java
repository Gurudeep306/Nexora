import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        int q = ni();
        int[] ns = new int[q];
        int top = 0;
        for (int i = 0; i < q; i++) { ns[i] = ni(); top = Math.max(top, ns[i]); }
        long[] ways = new long[top + 1];
        ways[0] = 1;
        for (int i = 1; i <= top; i++)
            for (int s = 1; s <= 3 && s <= i; s++) ways[i] = (ways[i] + ways[i - s]) % MOD;
        StringBuilder sb = new StringBuilder();
        for (int x : ns) sb.append(ways[x]).append('\n');  // each answer is one lookup
        System.out.print(sb);
    }
}
