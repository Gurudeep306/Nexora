import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] s = new int[n], e = new int[n];
        for (int i = 0; i < n; i++) { s[i] = ni(); e[i] = ni(); }
        int a = ni(), b = ni();
        StringBuilder body = new StringBuilder();
        int k = 0;
        for (int i = 0; i < n; i++) {
            if (e[i] <= a || s[i] >= b) { body.append(s[i]).append(' ').append(e[i]).append('\n'); k++; continue; }
            if (s[i] < a) { body.append(s[i]).append(' ').append(a).append('\n'); k++; }
            if (e[i] > b) { body.append(b).append(' ').append(e[i]).append('\n'); k++; }
        }
        System.out.print(k + "\n" + body);
    }
}
