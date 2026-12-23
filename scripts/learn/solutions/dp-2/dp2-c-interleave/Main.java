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
        String a = ns(), b = ns(), c = ns();
        int n = a.length(), m = b.length();
        if (n + m != c.length()) { System.out.println("NO"); return; }
        boolean[] can = new boolean[m + 1];
        for (int i = 0; i <= n; i++)
            for (int j = 0; j <= m; j++) {
                if (i == 0 && j == 0) { can[0] = true; continue; }
                boolean fromA = i > 0 && can[j] && a.charAt(i - 1) == c.charAt(i + j - 1);     // row i − 1
                boolean fromB = j > 0 && can[j - 1] && b.charAt(j - 1) == c.charAt(i + j - 1); // row i
                can[j] = fromA || fromB;
            }
        System.out.println(can[m] ? "YES" : "NO");
    }
}
