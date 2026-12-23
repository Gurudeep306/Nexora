import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static long nl() throws IOException {
        long r = 0; int b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), q = (int) nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int B = 1;
        while (B * B < n) B++;
        long[] block = new long[(n + B - 1) / B];
        for (int i = 0; i < n; i++) block[i / B] += a[i];
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = (int) nl();
            if (t == 1) {
                int i = (int) nl() - 1; long x = nl();
                block[i / B] += x - a[i];
                a[i] = x;
            } else {
                int l = (int) nl() - 1, r = (int) nl() - 1;
                long s = 0;
                while (l <= r && l % B != 0) s += a[l++];               // loose cells, left
                while (l + B - 1 <= r) { s += block[l / B]; l += B; }   // whole blocks
                while (l <= r) s += a[l++];                             // loose cells, right
                sb.append(s).append('\n');
            }
        }
        System.out.print(sb);
    }
}
