import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        long[] a = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        long cur = 0;
        for (int i = 0; i < k; i++) cur += a[i];             // the first window
        long best = cur;
        for (int i = k; i < n; i++) {
            cur += a[i] - a[i - k];                           // add the new value, drop the oldest
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}
