import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        byte[] buf = System.in.readAllBytes();
        int st = 0;
        while (buf[st] <= ' ') st++;
        int en = st;
        while (en < buf.length && buf[en] > ' ') en++;
        int n = en - st, m = 2 * n + 1;
        byte[] t = new byte[m];
        for (int i = 0; i < m; i++) t[i] = (i % 2 == 0) ? (byte) '#' : buf[st + i / 2];
        int[] d = new int[m];
        int l = 0, r = -1, best = 0, bi = 0;
        for (int i = 0; i < m; i++) {
            int k = (i > r) ? 0 : Math.min(d[l + r - i], r - i);   // start from the mirror
            while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
            d[i] = k;
            if (i + k > r) { l = i - k; r = i + k; }
            if (k > best) { best = k; bi = i; }   // strictly longer: keeps the leftmost
        }
        System.out.println(new String(buf, st + (bi - best) / 2, best));
    }
}
