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
        boolean[][] P = new boolean[n][n];
        int[] cuts = new int[n];
        for (int j = 0; j < n; j++) {
            cuts[j] = j;                                         // every letter alone
            char c = s.charAt(j);
            for (int i = 0; i <= j; i++)
                if (s.charAt(i) == c && (j - i < 2 || P[i + 1][j - 1])) {
                    P[i][j] = true;                              // last piece s[i..j] works
                    cuts[j] = Math.min(cuts[j], i == 0 ? 0 : cuts[i - 1] + 1);
                }
        }
        System.out.println(cuts[n - 1]);
    }
}
