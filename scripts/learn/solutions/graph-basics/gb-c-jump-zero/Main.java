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
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int s = ni();
        boolean[] seen = new boolean[n];
        int[] q = new int[n];
        int head = 0, tail = 0;
        seen[s] = true;
        q[tail++] = s;
        while (head < tail) {
            int i = q[head++];
            if (a[i] == 0) { System.out.println("YES"); return; }
            for (int j : new int[] {i - a[i], i + a[i]}) // the only two moves from i
                if (j >= 0 && j < n && !seen[j]) { seen[j] = true; q[tail++] = j; }
        }
        System.out.println("NO");
    }
}
