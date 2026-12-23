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
        final int B = 16, FULL = (1 << B) - 1;
        int[] a = new int[n], W = new int[1 << B];
        Arrays.fill(W, -1);
        for (int i = 0; i < n; i++) { a[i] = ni(); W[a[i]] = a[i]; }
        for (int b = 0; b < B; b++)                   // W[S] = the largest value inside S
            for (int S = 0; S <= FULL; S++)
                if ((S >> b & 1) == 1 && W[S ^ (1 << b)] > W[S]) W[S] = W[S ^ (1 << b)];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(W[FULL ^ a[i]]); }
        System.out.println(sb);
    }
}
