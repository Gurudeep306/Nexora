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
        String s = ns();
        int n = s.length();
        int[][] D = new int[n + 1][n + 1];                      // pieces s[i..j)
        for (int i = n - 1; i >= 0; i--)
            for (int j = i + 1; j <= n; j++) {
                int best = 1 + D[i + 1][j];                     // s[i] gets an inserted partner
                char c = s.charAt(i);
                if (c == '(' || c == '[') {
                    char want = c == '(' ? ')' : ']';
                    for (int k = i + 1; k < j; k++)
                        if (s.charAt(k) == want)                // s[i] matches s[k]
                            best = Math.min(best, D[i + 1][k] + D[k + 1][j]);
                }
                D[i][j] = best;
            }
        System.out.println(D[0][n]);
    }
}
