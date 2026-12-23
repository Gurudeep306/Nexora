import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        long[] res = new long[n];
        java.util.Arrays.fill(res, -1);
        int[] st = new int[n];
        int top = 0;
        for (int k = 0; k < 2 * n; k++) {
            int i = k % n;
            while (top > 0 && a[st[top - 1]] < a[i]) res[st[--top]] = a[i];
            if (k < n) st[top++] = i;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(res[i]); }
        System.out.println(sb);
    }
}
