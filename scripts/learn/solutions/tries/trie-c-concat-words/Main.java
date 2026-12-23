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
        int[] nxt = new int[26 * 100005];
        boolean[] isEnd = new boolean[100005];
        for (int i = 0; i < n; i++) {
            w[i] = next();
            int cur = 0;
            for (int k = 0; k < w[i].length(); k++) {
                int c = w[i].charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                cur = nxt[cur * 26 + c];
            }
            isEnd[cur] = true;
        }
        List<String> out = new ArrayList<>();
        for (String s : w) {
            int m = s.length();
            boolean[] ok = new boolean[m + 1];
            ok[0] = true;
            for (int i = 0; i < m; i++) {
                if (!ok[i]) continue;
                int cur = 0;
                for (int j = i; j < m; j++) {
                    cur = nxt[cur * 26 + s.charAt(j) - 'a'];
                    if (cur == 0) break;
                    if (isEnd[cur] && !(i == 0 && j + 1 == m)) ok[j + 1] = true;   // never the whole word
                }
            }
            if (ok[m]) out.add(s);
        }
        Collections.sort(out);
        System.out.println(out.isEmpty() ? "-" : String.join("\n", out));
    }
}
