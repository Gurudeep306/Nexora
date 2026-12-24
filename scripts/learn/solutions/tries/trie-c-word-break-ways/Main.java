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
        final long MOD = 1000000007L;
        String s = next();
        int m = nextInt(), size = 1;
        int[] nxt = new int[26 * 20005];
        boolean[] isEnd = new boolean[20005];
        for (int k = 0; k < m; k++) {
            String word = next();
            int cur = 0;
            for (int t = 0; t < word.length(); t++) {
                int c = word.charAt(t) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                cur = nxt[cur * 26 + c];
            }
            isEnd[cur] = true;
        }
        int n = s.length();
        long[] w = new long[n + 1];                 // ways to split the first i letters
        w[0] = 1;
        for (int i = 0; i < n; i++) {
            if (w[i] == 0) continue;
            int cur = 0;
            for (int j = i; j < n; j++) {           // one walk finds every word starting at i
                cur = nxt[cur * 26 + s.charAt(j) - 'a'];
                if (cur == 0) break;
                if (isEnd[cur]) w[j + 1] = (w[j + 1] + w[i]) % MOD;
            }
        }
        System.out.println(w[n]);
    }
}
