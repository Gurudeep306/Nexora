import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int R = (int) nl(), C = (int) nl(), k = (int) nl();
        long[][] P = new long[R + 1][C + 1];
        for (int i = 0; i < R; i++)
            for (int j = 0; j < C; j++)
                P[i + 1][j + 1] = nl() + P[i][j + 1] + P[i + 1][j] - P[i][j];
        long best = Long.MIN_VALUE;
        for (int i = 0; i + k <= R; i++)
            for (int j = 0; j + k <= C; j++)
                best = Math.max(best, P[i + k][j + k] - P[i][j + k] - P[i + k][j] + P[i][j]);
        System.out.println(best);
    }
}
