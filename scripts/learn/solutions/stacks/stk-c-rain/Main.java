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
        int[] st = new int[n];
        int top = 0;
        long water = 0;
        for (int i = 0; i < n; i++) {
            while (top > 0 && a[st[top - 1]] < a[i]) {
                long floor = a[st[--top]];
                if (top == 0) break;
                int left = st[top - 1];
                water += (Math.min(a[left], a[i]) - floor) * (i - left - 1);
            }
            st[top++] = i;
        }
        System.out.println(water);
    }
}
