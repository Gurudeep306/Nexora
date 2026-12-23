import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] pre = new long[n + 1];
        for (int i = 0; i < n; i++) { in.nextToken(); pre[i + 1] = pre[i] + (long) in.nval; }
        in.nextToken(); int q = (int) in.nval;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            in.nextToken(); int l = (int) in.nval;
            in.nextToken(); int r = (int) in.nval;
            sb.append(pre[r + 1] - pre[l]).append('\n');   // overs l..r
        }
        System.out.print(sb);
    }
}
