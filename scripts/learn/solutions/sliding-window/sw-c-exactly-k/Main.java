import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    static long atMost(int[] a, int k, int m) {
        if (k <= 0) return 0;
        int[] cnt = new int[m];
        long count = 0;
        int distinct = 0, l = 0;
        for (int r = 0; r < a.length; r++) {
            if (cnt[a[r]]++ == 0) distinct++;
            while (distinct > k) if (--cnt[a[l++]] == 0) distinct--;
            count += r - l + 1;
        }
        return count;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int[] s = a.clone();
        Arrays.sort(s);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || s[i] != s[i - 1]) s[m++] = s[i];
        for (int i = 0; i < n; i++) a[i] = Arrays.binarySearch(s, 0, m, a[i]);
        System.out.println(atMost(a, k, m) - atMost(a, k - 1, m));
    }
}
