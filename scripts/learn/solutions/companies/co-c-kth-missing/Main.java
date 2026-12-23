import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        long[] a = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        int lo = 0, hi = n;                              // first i with a[i] - (i+1) >= k
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (a[mid] - (mid + 1) < k) lo = mid + 1; else hi = mid;
        }
        System.out.println(lo + k);                      // lo list values sit below the answer
    }
}
