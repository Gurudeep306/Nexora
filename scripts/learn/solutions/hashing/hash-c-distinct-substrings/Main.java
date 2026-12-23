import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        String s = br.readLine().trim();
        final long M1 = 1000000007L, M2 = 998244353L, B1 = 131, B2 = 137;
        long p1 = 1, p2 = 1;
        for (int i = 0; i < k; i++) { p1 = p1 * B1 % M1; p2 = p2 * B2 % M2; }
        long[] keys = new long[n - k + 1];
        int cnt = 0;
        long h1 = 0, h2 = 0;
        for (int i = 0; i < n; i++) {
            int c = s.charAt(i);
            h1 = (h1 * B1 + c) % M1;
            h2 = (h2 * B2 + c) % M2;
            if (i >= k) {
                int o = s.charAt(i - k);
                h1 = ((h1 - o * p1) % M1 + M1) % M1;
                h2 = ((h2 - o * p2) % M2 + M2) % M2;
            }
            if (i >= k - 1) keys[cnt++] = (h1 << 32) | h2;     // both < 2^30: the pair fits in one long
        }
        Arrays.sort(keys);
        int distinct = 0;
        for (int i = 0; i < cnt; i++) if (i == 0 || keys[i] != keys[i - 1]) distinct++;
        System.out.println(distinct);
    }
}
