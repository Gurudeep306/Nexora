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
        int n = ni(), k = ni();
        long[] h = new long[n], cost = new long[n];
        for (int i = 0; i < n; i++) h[i] = nl();
        Arrays.fill(cost, Long.MAX_VALUE);
        cost[0] = 0;
        for (int j = 1; j < n; j++)
            for (int i = Math.max(0, j - k); i < j; i++)        // the last jump came from i
                cost[j] = Math.min(cost[j], cost[i] + Math.abs(h[j] - h[i]));
        System.out.println(cost[n - 1]);
    }
}
