import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        int[] cnt = new int[3];
        for (int i = 0; i < n; i++) { in.nextToken(); cnt[(int) in.nval]++; }
        StringBuilder sb = new StringBuilder(2 * n);
        for (int v = 0; v < 3; v++)
            for (int k = 0; k < cnt[v]; k++) { if (sb.length() > 0) sb.append(' '); sb.append(v); }   // cnt[v] copies of v
        System.out.println(sb);
    }
}
