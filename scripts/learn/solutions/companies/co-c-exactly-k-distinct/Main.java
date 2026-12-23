import java.io.*;
import java.util.*;

public class Main {
    static int n;
    static int[] a;

    static long atMost(int m) {                                 // subarrays with at most m different values
        int[] cnt = new int[n + 1];
        int left = 0, distinct = 0;
        long tot = 0;
        for (int right = 0; right < n; right++) {
            if (cnt[a[right]]++ == 0) distinct++;
            while (distinct > m) if (--cnt[a[left++]] == 0) distinct--;
            tot += right - left + 1;                            // every start in [left, right]
        }
        return tot;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); n = (int) in.nval;
        in.nextToken(); int k = (int) in.nval;
        a = new int[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
        System.out.println(atMost(k) - atMost(k - 1));          // exactly k
    }
}
