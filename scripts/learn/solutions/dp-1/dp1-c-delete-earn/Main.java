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
        int n = ni();
        long[] gain = new long[10001];
        for (int i = 0; i < n; i++) { int x = ni(); gain[x] += x; }   // take all copies of x
        long prev2 = 0, prev1 = 0;
        for (int x = 1; x <= 10000; x++) {      // the robber over values
            long cur = Math.max(prev1, prev2 + gain[x]);
            prev2 = prev1; prev1 = cur;
        }
        System.out.println(prev1);
    }
}
