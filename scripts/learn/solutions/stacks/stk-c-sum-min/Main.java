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
        final long MOD = 1_000_000_007L;
        long[] L = new long[n], R = new long[n];
        int[] st = new int[n];
        int top = 0;
        for (int i = 0; i < n; i++) {
            while (top > 0 && a[st[top - 1]] >= a[i]) top--;
            L[i] = i - (top == 0 ? -1 : st[top - 1]);
            st[top++] = i;
        }
        top = 0;
        for (int i = n - 1; i >= 0; i--) {
            while (top > 0 && a[st[top - 1]] > a[i]) top--;
            R[i] = (top == 0 ? n : st[top - 1]) - i;
            st[top++] = i;
        }
        long total = 0;
        for (int i = 0; i < n; i++) total = (total + a[i] % MOD * ((L[i] * R[i]) % MOD)) % MOD;
        System.out.println(total);
    }
}
