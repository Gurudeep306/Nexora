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
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray())
            if (sb.length() == 0 || sb.charAt(sb.length() - 1) != c) sb.append(c);   // squeeze runs
        String u = sb.toString();
        int n = u.length();
        int[][] D = new int[n][n];
        for (int i = n - 1; i >= 0; i--) {
            D[i][i] = 1;
            for (int j = i + 1; j < n; j++) {
                int best = D[i][j - 1] + 1;                  // u[j] gets its own turn
                for (int k = i; k < j; k++)
                    if (u.charAt(k) == u.charAt(j))          // stretch u[k]'s turn to j
                        best = Math.min(best, D[i][k] + (k + 1 <= j - 1 ? D[k + 1][j - 1] : 0));
                D[i][j] = best;
            }
        }
        System.out.println(D[0][n - 1]);
    }
}
