import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        int w = 0;                               // a[0..w-1] = the non-zeros so far
        for (int i = 0; i < n; i++)
            if (a[i] != 0) a[w++] = a[i];
        while (w < n) a[w++] = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(a[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}
