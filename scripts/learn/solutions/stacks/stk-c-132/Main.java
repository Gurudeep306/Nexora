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
        long[] st = new long[n];
        int top = 0;
        long third = Long.MIN_VALUE;
        for (int i = n - 1; i >= 0; i--) {
            if (a[i] < third) { System.out.println("YES"); return; }
            while (top > 0 && st[top - 1] < a[i]) third = st[--top];
            st[top++] = a[i];
        }
        System.out.println("NO");
    }
}
