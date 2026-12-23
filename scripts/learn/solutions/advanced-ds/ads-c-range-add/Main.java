import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static long nl() throws IOException {
        long r = 0; int b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return neg ? -r : r;
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), q = (int) nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int B = 1;
        while (B * B < n) B++;
        int nb = (n + B - 1) / B;
        long[] bsum = new long[nb], lazy = new long[nb];   // lazy[b]: added to every cell of block b
        for (int i = 0; i < n; i++) bsum[i / B] += a[i];
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = (int) nl(), l = (int) nl() - 1, r = (int) nl() - 1;
            if (t == 1) {
                long x = nl();
                while (l <= r && l % B != 0) { a[l] += x; bsum[l / B] += x; l++; }
                while (l + B - 1 <= r) { lazy[l / B] += x; l += B; }
                while (l <= r) { a[l] += x; bsum[l / B] += x; l++; }
            } else {
                long s = 0;
                while (l <= r && l % B != 0) { s += a[l] + lazy[l / B]; l++; }
                while (l + B - 1 <= r) { s += bsum[l / B] + lazy[l / B] * B; l += B; }
                while (l <= r) { s += a[l] + lazy[l / B]; l++; }
                sb.append(s).append('\n');
            }
        }
        System.out.print(sb);
    }
}
