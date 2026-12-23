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
        String t = ns(), p = ns();
        int n = t.length(), m = p.length();
        boolean[][] M = new boolean[m + 1][n + 1];
        M[0][0] = true;
        for (int i = 1; i <= m; i++) {
            char c = p.charAt(i - 1);
            if (c == '*') {
                char x = p.charAt(i - 2);
                for (int j = 0; j <= n; j++)
                    M[i][j] = M[i - 2][j]                                            // x* matches nothing
                           || (j > 0 && (x == '.' || x == t.charAt(j - 1)) && M[i][j - 1]); // one more x
            } else {
                for (int j = 1; j <= n; j++)
                    M[i][j] = (c == '.' || c == t.charAt(j - 1)) && M[i - 1][j - 1];
            }
        }
        System.out.println(M[m][n] ? "YES" : "NO");
    }
}
