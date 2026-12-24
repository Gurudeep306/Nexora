import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), size = 1;
        int[] nxt = new int[26 * 200005], sub = new int[200005];
        boolean[] isEnd = new boolean[200005];
        for (int i = 0; i < n; i++) {
            String w = next();
            int cur = 0;
            for (int k = 0; k < w.length(); k++) {
                int c = w.charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                cur = nxt[cur * 26 + c];
                sub[cur]++;                         // one more word ends in this subtree
            }
            isEnd[cur] = true;
        }
        int q = nextInt();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            StringBuilder w = new StringBuilder(next());
            long k = nextLong();
            int cur = 0;
            for (int i = 0; i < w.length(); i++) if ((cur = nxt[cur * 26 + w.charAt(i) - 'a']) == 0) break;
            if (cur == 0 || sub[cur] < k) { out.append("-1\n"); continue; }
            while (true) {
                if (isEnd[cur]) {
                    if (k == 1) break;              // this node's own word is the k-th
                    k--;
                }
                for (int c = 0; c < 26; c++) {
                    int ch = nxt[cur * 26 + c];
                    if (ch == 0) continue;
                    if (sub[ch] >= k) { w.append((char) ('a' + c)); cur = ch; break; }
                    k -= sub[ch];                   // skip this whole branch
                }
            }
            out.append(w).append('\n');
        }
        System.out.print(out);
    }
}
