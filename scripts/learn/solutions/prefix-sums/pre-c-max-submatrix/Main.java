import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int R = (int) nl(), C = (int) nl();
        long[][] M = new long[R][C];
        for (int i = 0; i < R; i++) for (int j = 0; j < C; j++) M[i][j] = nl();
        long best = Long.MIN_VALUE;
        long[] col = new long[C];
        for (int top = 0; top < R; top++) {
            java.util.Arrays.fill(col, 0);
            for (int bot = top; bot < R; bot++) {
                long run = 0;
                for (int j = 0; j < C; j++) {
                    col[j] += M[bot][j];
                    run = j == 0 ? col[j] : Math.max(col[j], run + col[j]);
                    best = Math.max(best, run);
                }
            }
        }
        System.out.println(best);
    }
}
