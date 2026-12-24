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
        int[] nxt = new int[26 * 200005], kids = new int[200005];
        boolean[] isEnd = new boolean[200005];
        for (int i = 0; i < n; i++) {
            String w = next();
            int cur = 0;
            for (int k = 0; k < w.length(); k++) {
                int c = w.charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) { nxt[cur * 26 + c] = size++; kids[cur]++; }
                cur = nxt[cur * 26 + c];
            }
            isEnd[cur] = true;
        }
        StringBuilder ans = new StringBuilder();
        int cur = 0;
        while (kids[cur] == 1 && !isEnd[cur]) {     // nothing branches and no word stops here
            int c = 0;
            while (nxt[cur * 26 + c] == 0) c++;
            ans.append((char) ('a' + c));
            cur = nxt[cur * 26 + c];
        }
        System.out.println(ans.length() == 0 ? "-" : ans.toString());
    }
}
