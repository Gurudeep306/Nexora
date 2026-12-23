import java.io.*;
import java.util.*;

public class Main {
    static long[] a;

    static long sum(int i) {
        if (i == a.length) return 0;       // the empty suffix
        return a[i] + sum(i + 1);          // trust the rest
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(in.readLine().trim());
        StringTokenizer st = new StringTokenizer(in.readLine());
        a = new long[n];
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        System.out.println(sum(0));
    }
}
