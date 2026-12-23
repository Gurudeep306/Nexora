import java.io.*;
import java.util.*;

public class Main {
    static long[] a;

    static boolean isSorted(int i) {
        if (i >= a.length - 1) return true;         // 0 or 1 elements left
        return a[i] <= a[i + 1] && isSorted(i + 1);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(in.readLine().trim());
        StringTokenizer st = new StringTokenizer(in.readLine());
        a = new long[n];
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        System.out.println(isSorted(0) ? "YES" : "NO");
    }
}
