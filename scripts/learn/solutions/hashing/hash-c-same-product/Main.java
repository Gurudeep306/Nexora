import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        // products are at most 10^8: sort them and count runs (no boxing)
        int m = n * (n - 1) / 2, p = 0;
        int[] prod = new int[m];
        for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) prod[p++] = a[i] * a[j];
        Arrays.sort(prod);
        long total = 0;
        for (int i = 0; i < m;) {
            int j = i;
            while (j < m && prod[j] == prod[i]) j++;
            long c = j - i;
            total += 8 * (c * (c - 1) / 2);
            i = j;
        }
        System.out.println(total);
    }
}
