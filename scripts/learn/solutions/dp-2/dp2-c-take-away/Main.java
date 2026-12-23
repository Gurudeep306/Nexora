import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }
    public static void main(String[] args) throws IOException {
        int m = ni();
        int[] mv = new int[m];
        for (int i = 0; i < m; i++) mv[i] = ni();
        int q = ni();
        int[] qs = new int[q];
        int N = 0;
        for (int i = 0; i < q; i++) { qs[i] = ni(); N = Math.max(N, qs[i]); }
        boolean[] win = new boolean[N + 1];               // win[0] = false: no move
        for (int x = 1; x <= N; x++)
            for (int s : mv)
                if (s <= x && !win[x - s]) { win[x] = true; break; }   // leave the opponent a loss
        StringBuilder out = new StringBuilder();
        for (int x : qs) out.append(win[x] ? "First\n" : "Second\n");
        System.out.print(out);
    }
}
