import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int r = ni(), c = ni(), q = ni();
        int[][] M = new int[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) M[i][j] = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int x = ni();
            int i = r - 1, j = 0;
            long cnt = 0;
            while (i >= 0 && j < c) {
                if (M[i][j] <= x) { cnt += i + 1; j++; }
                else i--;
            }
            sb.append(cnt).append('\n');
        }
        System.out.print(sb);
    }
}
