import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        String[] a = new String[n];
        for (int i = 0; i < n; i++) a[i] = br.readLine().trim();
        Arrays.sort(a);   // same length: ASCII order is dictionary order
        StringBuilder sb = new StringBuilder();
        for (String s : a) sb.append(s).append('\n');
        System.out.print(sb);
    }
}
