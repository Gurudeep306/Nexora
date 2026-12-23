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
        long k = nextLong();
        HashMap<Long, Integer> seen = new HashMap<>(2 * n + 2);   // prefix sum -> how many times so far
        seen.put(0L, 1);
        long p = 0, ans = 0;
        for (int i = 0; i < n; i++) {
            p += nextLong();
            ans += seen.getOrDefault(p - k, 0);       // count first,
            seen.merge(p, 1, Integer::sum);           // then add this prefix
        }
        System.out.println(ans);
    }
}
