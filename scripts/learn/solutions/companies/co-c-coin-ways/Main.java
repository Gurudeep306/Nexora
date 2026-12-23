import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), amt = Integer.parseInt(st.nextToken());
        final long MOD = 1_000_000_007L;
        long[] ways = new long[amt + 1];
        ways[0] = 1;                                         // pay nothing
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) {
            int v = Integer.parseInt(st.nextToken());        // coins outside: each combination counted once
            for (int x = v; x <= amt; x++) ways[x] = (ways[x] + ways[x - v]) % MOD;   // upwards: reuse allowed
        }
        System.out.println(ways[amt]);
    }
}
