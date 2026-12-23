import java.io.*;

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
        final int B = 16;
        int[] a = new int[n], F = new int[1 << B];
        for (int i = 0; i < n; i++) { a[i] = ni(); F[a[i]]++; }
        for (int b = 0; b < B; b++)                   // let bit b go: add the masks without it
            for (int S = 0; S < (1 << B); S++)
                if ((S >> b & 1) == 1) F[S] += F[S ^ (1 << b)];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(F[a[i]]); }
        System.out.println(sb);
    }
}
