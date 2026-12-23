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
    static int[][] nexts(String x) {
        int[][] nx = new int[x.length() + 1][26];
        java.util.Arrays.fill(nx[x.length()], -1);
        for (int i = x.length() - 1; i >= 0; i--) {
            nx[i] = nx[i + 1].clone();
            nx[i][x.charAt(i) - 'a'] = i;
        }
        return nx;
    }

    public static void main(String[] args) throws IOException {
        String a = ns(), b = ns();
        int n = a.length(), m = b.length();
        short[][] S = new short[n + 2][m + 2];                       // LCS of a[i..], b[j..]
        for (int i = n - 1; i >= 0; i--)
            for (int j = m - 1; j >= 0; j--)
                S[i][j] = (short) (a.charAt(i) == b.charAt(j) ? S[i + 1][j + 1] + 1 : Math.max(S[i + 1][j], S[i][j + 1]));
        int[][] na = nexts(a), nb = nexts(b);
        int i = 0, j = 0, need = S[0][0];
        StringBuilder out = new StringBuilder();
        while (need > 0)
            for (int c = 0; c < 26; c++) {
                int p = na[i][c], q = nb[j][c];
                if (p >= 0 && q >= 0 && S[p + 1][q + 1] == need - 1) {   // c can come next
                    out.append((char) ('a' + c));
                    i = p + 1; j = q + 1; need--;
                    break;
                }
            }
        System.out.println(out);
    }
}
