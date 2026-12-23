import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int m = (int) in.nval;
        long[] a = new long[n], b = new long[m];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        for (int i = 0; i < m; i++) { in.nextToken(); b[i] = (long) in.nval; }
        StringBuilder sb = new StringBuilder();
        int i = 0, j = 0;
        while (i < n && j < m) sb.append(a[i] <= b[j] ? a[i++] : b[j++]).append(' ');   // smaller front first
        while (i < n) sb.append(a[i++]).append(' ');
        while (j < m) sb.append(b[j++]).append(' ');
        System.out.println(sb.toString().trim());
    }
}
