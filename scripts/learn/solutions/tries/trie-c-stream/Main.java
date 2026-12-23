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
        int[] nxt = new int[26 * 100005];
        boolean[] isEnd = new boolean[100005];
        for (int i = 0; i < n; i++) {
            String w = next();
            int cur = 0;
            for (int k = w.length() - 1; k >= 0; k--) {   // insert reversed
                int c = w.charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                cur = nxt[cur * 26 + c];
            }
            isEnd[cur] = true;
        }
        String s = next();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char hit = '0';
            int cur = 0;
            for (int j = i; j >= 0; j--) {          // walk back from the newest letter
                cur = nxt[cur * 26 + s.charAt(j) - 'a'];
                if (cur == 0) break;
                if (isEnd[cur]) { hit = '1'; break; }
            }
            out.append(hit);
        }
        System.out.println(out);
    }
}
