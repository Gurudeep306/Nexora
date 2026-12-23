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
        int n = nextInt();
        int[] nxt = new int[10 * 1000005];
        boolean[] isEnd = new boolean[1000005];
        int size = 1;
        boolean ok = true;
        for (int i = 0; i < n && ok; i++) {
            String s = next();
            int cur = 0;
            boolean made = false;
            for (int k = 0; k < s.length(); k++) {
                int c = s.charAt(k) - '0';
                made = false;
                if (nxt[cur * 10 + c] == 0) { nxt[cur * 10 + c] = size++; made = true; }
                cur = nxt[cur * 10 + c];
                if (isEnd[cur]) ok = false;         // an earlier number is a prefix of this one
            }
            if (!made) ok = false;                  // this number is a prefix of (or equal to) an earlier one
            isEnd[cur] = true;
        }
        System.out.println(ok ? "YES" : "NO");
    }
}
