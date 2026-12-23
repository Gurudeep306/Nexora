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
        for (long x : a) {
            boolean alive = true;
            while (alive && x < 0 && top > 0 && st[top - 1] > 0) {
                if (st[top - 1] < -x) top--;
                else { if (st[top - 1] == -x) top--; alive = false; }
            }
            if (alive) st[top++] = x;
        }
        if (top == 0) { System.out.println("EMPTY"); return; }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < top; i++) { if (i > 0) sb.append(' '); sb.append(st[i]); }
        System.out.println(sb);
    }
}
