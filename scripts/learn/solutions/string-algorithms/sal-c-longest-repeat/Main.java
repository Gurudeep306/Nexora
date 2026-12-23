import java.io.*;
import java.util.*;

public class Main {
    static final long M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;
    static int n;
    static long[] h1, h2, p1, p2;

    static boolean repeats(int L) {   // does some window of length L occur twice?
        long[] keys = new long[n - L + 1];
        for (int i = 0; i + L <= n; i++) {
            long a = ((h1[i + L] - h1[i] * p1[L]) % M1 + M1) % M1;
            long b = ((h2[i + L] - h2[i] * p2[L]) % M2 + M2) % M2;
            keys[i] = a * M2 + b;
        }
        Arrays.sort(keys);
        for (int i = 1; i < keys.length; i++) if (keys[i] == keys[i - 1]) return true;
        return false;
    }

    public static void main(String[] args) throws IOException {
        byte[] s = new String(System.in.readAllBytes()).trim().split("\\s+")[0].getBytes();
        n = s.length;
        h1 = new long[n + 1]; h2 = new long[n + 1]; p1 = new long[n + 1]; p2 = new long[n + 1];
        p1[0] = p2[0] = 1;
        for (int i = 0; i < n; i++) {
            h1[i + 1] = (h1[i] * B1 + s[i]) % M1;
            h2[i + 1] = (h2[i] * B2 + s[i]) % M2;
            p1[i + 1] = p1[i] * B1 % M1;
            p2[i + 1] = p2[i] * B2 % M2;
        }
        int lo = 0, hi = n - 1;   // repeats(lo) is true
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            if (repeats(mid)) lo = mid;
            else hi = mid - 1;
        }
        System.out.println(lo);
    }
}
