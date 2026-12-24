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
        String s = next();
        int n = s.length(), size = 1;
        int[] nxt = new int[26 * (n * (n + 1) / 2 + 2)];
        for (int i = 0; i < n; i++) {               // insert the suffix s[i ...]
            int cur = 0;
            for (int j = i; j < n; j++) {
                int c = s.charAt(j) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;   // a new substring
                cur = nxt[cur * 26 + c];
            }
        }
        System.out.println(size - 1);
    }
}
