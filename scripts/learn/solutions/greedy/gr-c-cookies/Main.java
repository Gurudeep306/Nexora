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
        int n = ni(), m = ni();
        long[] g = new long[n], s = new long[m];
        for (int i = 0; i < n; i++) g[i] = nl();
        for (int j = 0; j < m; j++) s[j] = nl();
        Arrays.sort(g);
        Arrays.sort(s);
        int i = 0;                              // least greedy child still unhappy
        for (int j = 0; j < m && i < n; j++)
            if (s[j] >= g[i]) i++;              // smallest cookie that is enough
        System.out.println(i);
    }
}
