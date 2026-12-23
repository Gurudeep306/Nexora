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
        int[] ind = new int[n + 1], out = new int[n + 1];
        for (int i = 0; i < m; i++) {
            out[ni()]++;
            ind[ni()]++;
        }
        int sources = 0, sinks = 0;
        for (int x = 1; x <= n; x++) {
            if (ind[x] == 0) sources++;
            if (out[x] == 0) sinks++;
        }
        System.out.println(sources + " " + sinks);
    }
}
