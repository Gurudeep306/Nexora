import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int[] s = a.clone();
        Arrays.sort(s);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || s[i] != s[i - 1]) s[m++] = s[i];
        for (int i = 0; i < n; i++) a[i] = Arrays.binarySearch(s, 0, m, a[i]);
        int[] cnt = new int[m];
        int distinct = 0;
        for (int i = 0; i < k; i++) if (cnt[a[i]]++ == 0) distinct++;
        StringBuilder sb = new StringBuilder();
        sb.append(distinct);
        for (int r = k; r < n; r++) {
            if (cnt[a[r]]++ == 0) distinct++;
            if (--cnt[a[r - k]] == 0) distinct--;
            sb.append(' ').append(distinct);
        }
        System.out.println(sb);
    }
}
