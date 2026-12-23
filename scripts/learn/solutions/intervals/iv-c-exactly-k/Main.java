import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] S = new long[n], E = new long[n];
        for (int i = 0; i < n; i++) { S[i] = nl(); E[i] = nl() + 1; }
        int k = ni();
        Arrays.sort(S);
        Arrays.sort(E);
        // merge the two sorted lists of event positions
        int i = 0, j = 0, run = 0;
        long total = 0;
        while (i < n || j < n) {
            long x = Math.min(i < n ? S[i] : Long.MAX_VALUE, j < n ? E[j] : Long.MAX_VALUE);
            while (i < n && S[i] == x) { run++; i++; }
            while (j < n && E[j] == x) { run--; j++; }
            if (j < n && run == k) {
                long next = Math.min(i < n ? S[i] : Long.MAX_VALUE, E[j]);
                total += next - x;
            }
        }
        System.out.println(total);
    }
}
