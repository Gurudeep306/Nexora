import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        long[] a = read(br), b = read(br);
        StringBuilder sb = new StringBuilder();
        int i = 0, j = 0;
        while (i < a.length && j < b.length) {
            if (a[i] == b[j]) { if (sb.length() > 0) sb.append(' '); sb.append(a[i]); i++; j++; }   // one copy from each
            else if (a[i] < b[j]) i++;        // a[i] has no partner left in b
            else j++;
        }
        System.out.println(sb.length() == 0 ? "NONE" : sb);
    }

    static long[] read(BufferedReader br) throws IOException {
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long[] x = new long[n];
        for (int i = 0; i < n; i++) x[i] = Long.parseLong(st.nextToken());
        return x;
    }
}
