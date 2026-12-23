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
        int n = ni(); long W = nl();
        long[] w = new long[n]; int[] v = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { w[i] = nl(); v[i] = ni(); total += v[i]; }
        final long INF = Long.MAX_VALUE / 2;
        long[] least = new long[total + 1];          // least[x]: lightest set worth exactly x
        Arrays.fill(least, INF);
        least[0] = 0;
        for (int i = 0; i < n; i++)
            for (int x = total; x >= v[i]; x--)
                least[x] = Math.min(least[x], least[x - v[i]] + w[i]);
        int ans = 0;
        for (int x = total; x >= 0; x--) if (least[x] <= W) { ans = x; break; }
        System.out.println(ans);
    }
}
