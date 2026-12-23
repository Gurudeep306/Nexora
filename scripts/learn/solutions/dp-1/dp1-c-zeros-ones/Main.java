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
        int n = ni(), m0 = ni(), m1 = ni();
        int[][] best = new int[m0 + 1][m1 + 1];
        for (int i = 0; i < n; i++) {
            String s = ns();
            int z = 0;
            for (char ch : s.toCharArray()) if (ch == '0') z++;
            int o = s.length() - z;
            for (int a = m0; a >= z; a--)           // both downward: each string once
                for (int b = m1; b >= o; b--)
                    best[a][b] = Math.max(best[a][b], best[a - z][b - o] + 1);
        }
        System.out.println(best[m0][m1]);
    }
}
