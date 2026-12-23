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
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int[] from = new int[n];                     // longest run starting at i
        int L = 0;
        for (int i = n - 1; i >= 0; i--) {
            from[i] = 1;
            for (int j = i + 1; j < n; j++)
                if (a[j] > a[i]) from[i] = Math.max(from[i], from[j] + 1);
            L = Math.max(L, from[i]);
        }
        StringBuilder sb = new StringBuilder();
        sb.append(L).append('\n');
        int prev = -1;
        for (int need = L; need >= 1; need--) {      // smallest value that can still finish
            int pick = -1;
            for (int j = prev + 1; j < n; j++)
                if (from[j] == need && (prev < 0 || a[j] > a[prev]) && (pick < 0 || a[j] < a[pick])) pick = j;
            sb.append(a[pick]).append(need > 1 ? " " : "\n");
            prev = pick;
        }
        System.out.print(sb);
    }
}
