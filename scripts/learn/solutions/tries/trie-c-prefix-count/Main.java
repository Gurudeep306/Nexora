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
        int n = nextInt(), q = nextInt();
        int[] nxt = new int[26 * 200005];
        int[] pass = new int[200005];
        int size = 1;
        for (int i = 0; i < n; i++) {
            String w = next();
            int cur = 0;
            for (int k = 0; k < w.length(); k++) {
                int c = w.charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                cur = nxt[cur * 26 + c];
                pass[cur]++;                        // one more word goes through here
            }
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String p = next();
            int cur = 0;
            for (int k = 0; k < p.length() && (k == 0 || cur != 0); k++) cur = nxt[cur * 26 + p.charAt(k) - 'a'];
            out.append(cur != 0 ? pass[cur] : 0).append('\n');
        }
        System.out.print(out);
    }
}
