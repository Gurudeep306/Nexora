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
        int n = ni(), m = ni();
        int[] ind = new int[n + 1];
        for (int i = 0; i < m; i++) {
            ni();
            ind[ni()]++; // one more arrow points into v
        }
        StringBuilder sb = new StringBuilder();
        int k = 0;
        for (int x = 1; x <= n; x++) {
            if (ind[x] == 0) {
                if (k++ > 0) sb.append(' ');
                sb.append(x);
            }
        }
        System.out.println(k == 0 ? "0" : k + "\n" + sb);
    }
}
