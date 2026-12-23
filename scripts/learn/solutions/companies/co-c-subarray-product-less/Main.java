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
        long prod = 1, ans = 0;
        int left = 0;
        for (int right = 0; right < n; right++) {
            prod *= a[right];                                     // stays below k * 1000
            while (left <= right && prod >= k) prod /= a[left++]; // shrink until the product is small
            ans += right - left + 1;                              // every start in [left, right] works
        }
        System.out.println(ans);
    }
}
