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
        String[] w = new String[n];
        int[] nxt = new int[26 * 200005], pass = new int[200005];
        for (int i = 0; i < n; i++) {
            w[i] = next();
            int cur = 0;
            for (int k = 0; k < w[i].length(); k++) {
                int c = w[i].charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                cur = nxt[cur * 26 + c];
                pass[cur]++;
            }
        }
        StringBuilder out = new StringBuilder();
        for (String s : w) {
            int cur = 0, i = 0;
            while (i < s.length()) {
                cur = nxt[cur * 26 + s.charAt(i++) - 'a'];
                if (pass[cur] == 1) break;          // only this word goes through here
            }
            out.append(s, 0, i).append('\n');
        }
        System.out.print(out);
    }
}
