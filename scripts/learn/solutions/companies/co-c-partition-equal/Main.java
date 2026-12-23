import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { a[i] = Integer.parseInt(st.nextToken()); total += a[i]; }
        if (total % 2 != 0) { System.out.println("NO"); return; }     // odd totals never split
        int half = total / 2;
        boolean[] can = new boolean[half + 1];
        can[0] = true;
        for (int x : a)
            for (int s = half; s >= x; s--) if (can[s - x]) can[s] = true;   // downwards: each value once
        System.out.println(can[half] ? "YES" : "NO");
    }
}
