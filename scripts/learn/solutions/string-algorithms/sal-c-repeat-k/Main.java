import java.io.*;

public class Main {
    // Suffix array by prefix doubling with counting sort (cyclic shifts of s + '$').
    static int[] suffixArray(byte[] str) {
        int n = str.length + 1, classes = 1;
        int[] s = new int[n];
        for (int i = 0; i < n - 1; i++) s[i] = str[i] & 255;
        s[n - 1] = '$';                             // smaller than every letter
        int[] p = new int[n], c = new int[n], cnt = new int[Math.max(256, n)], pn = new int[n], cn = new int[n];
        for (int i = 0; i < n; i++) cnt[s[i]]++;
        for (int i = 1; i < 256; i++) cnt[i] += cnt[i - 1];
        for (int i = 0; i < n; i++) p[--cnt[s[i]]] = i;
        for (int i = 1; i < n; i++) {
            if (s[p[i]] != s[p[i - 1]]) classes++;
            c[p[i]] = classes - 1;
        }
        for (int h = 1; h < n; h <<= 1) {
            for (int i = 0; i < n; i++) pn[i] = (p[i] - h + n) % n;   // already sorted by the second half
            java.util.Arrays.fill(cnt, 0, classes, 0);
            for (int i = 0; i < n; i++) cnt[c[pn[i]]]++;
            for (int i = 1; i < classes; i++) cnt[i] += cnt[i - 1];
            for (int i = n - 1; i >= 0; i--) p[--cnt[c[pn[i]]]] = pn[i];   // stable by the first half
            cn[p[0]] = 0;
            classes = 1;
            for (int i = 1; i < n; i++) {
                if (c[p[i]] != c[p[i - 1]] || c[(p[i] + h) % n] != c[(p[i - 1] + h) % n]) classes++;
                cn[p[i]] = classes - 1;
            }
            int[] tmp = c; c = cn; cn = tmp;
            if (classes == n) break;
        }
        return java.util.Arrays.copyOfRange(p, 1, n);   // drop the suffix "$"
    }

    // Kasai: lcp[r] = common prefix of the suffixes at sorted positions r-1 and r.
    static int[] lcpArray(byte[] s, int[] sa) {
        int n = s.length, h = 0;
        int[] rank = new int[n], lcp = new int[n];
        for (int r = 0; r < n; r++) rank[sa[r]] = r;
        for (int i = 0; i < n; i++) {
            if (rank[i] == 0) { h = 0; continue; }
            int j = sa[rank[i] - 1];
            while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;
            lcp[rank[i]] = h;
            if (h > 0) h--;
        }
        return lcp;
    }

    public static void main(String[] args) throws IOException {
        String[] in = new String(System.in.readAllBytes()).trim().split("\\s+");
        int n = Integer.parseInt(in[0]), k = Integer.parseInt(in[1]);
        byte[] s = in[2].getBytes();
        if (k == 1) { System.out.println(n); return; }
        int[] lcp = lcpArray(s, suffixArray(s));
        // k suffixes in a row share the minimum of k - 1 consecutive LCP values.
        int w = k - 1, best = 0, head = 0, tail = 0;
        int[] dq = new int[n];
        for (int r = 1; r < n; r++) {
            while (tail > head && lcp[dq[tail - 1]] >= lcp[r]) tail--;
            dq[tail++] = r;
            if (dq[head] <= r - w) head++;
            if (r >= w) best = Math.max(best, lcp[dq[head]]);
        }
        System.out.println(best);
    }
}
