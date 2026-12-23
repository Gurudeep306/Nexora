import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int k = Integer.parseInt(st.nextToken());
        long[] seen = new long[k];
        seen[0] = 1;                                     // the empty prefix
        long p = 0, ans = 0;
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) {
            long x = Long.parseLong(st.nextToken());
            p = ((p + x) % k + k) % k;                   // keep the remainder in [0, k)
            ans += seen[(int) p];                        // earlier prefixes with the same remainder
            seen[(int) p]++;
        }
        System.out.println(ans);
    }
}
