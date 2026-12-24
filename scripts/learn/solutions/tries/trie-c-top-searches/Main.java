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

    static String[] word;
    static long[] cnt;

    static boolean better(int a, int b) { return cnt[a] != cnt[b] ? cnt[a] > cnt[b] : word[a].compareTo(word[b]) < 0; }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), size = 1;
        word = new String[n];
        cnt = new long[n];
        int[] nxt = new int[26 * 200005];
        int[][] top = new int[200005][3];
        int[] tn = new int[200005];
        for (int i = 0; i < n; i++) {
            word[i] = next();
            cnt[i] = nextLong();
            int cur = 0;
            for (int k = 0; k < word[i].length(); k++) {
                int c = word[i].charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                cur = nxt[cur * 26 + c];
                int[] t = top[cur];                 // insert i into this node's best three
                int j = Math.min(tn[cur], 2);
                if (tn[cur] == 3 && !better(i, t[2])) continue;
                t[j] = i;
                if (tn[cur] < 3) tn[cur]++;
                for (; j > 0 && better(t[j], t[j - 1]); j--) { int x = t[j]; t[j] = t[j - 1]; t[j - 1] = x; }
            }
        }
        int q = nextInt();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            String p = next();
            int cur = 0;
            for (int k = 0; k < p.length(); k++) if ((cur = nxt[cur * 26 + p.charAt(k) - 'a']) == 0) break;
            if (cur == 0) { out.append("-\n"); continue; }
            for (int k = 0; k < tn[cur]; k++) out.append(k > 0 ? " " : "").append(word[top[cur][k]]);
            out.append('\n');
        }
        System.out.print(out);
    }
}
