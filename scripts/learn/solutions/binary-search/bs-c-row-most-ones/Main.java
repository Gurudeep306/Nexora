import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int r = ni(), c = ni();
        byte[] M = new byte[r * c];
        for (int i = 0; i < r * c; i++) M[i] = (byte) ni();
        int j = c, best = 0, row = -1;
        for (int i = 0; i < r; i++)
            while (j > 0 && M[i * c + j - 1] == 1) { j--; best = c - j; row = i; }
        System.out.println(row + " " + best);
    }
}
