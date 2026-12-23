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
        int[] a = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        boolean[] can = new boolean[total + 1];
        can[0] = true;
        for (int x : a)
            for (int s = total; s >= x; s--) if (can[s - x]) can[s] = true;
        for (int s = total / 2; s >= 0; s--)        // the reachable sum nearest the middle
            if (can[s]) { System.out.println(total - 2 * s); break; }
    }
}
