import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        int[] cnt = new int[n + 1];
        for (int i = 0; i < n; i++) { in.nextToken(); cnt[(int) in.nval]++; }
        int rep = 0, miss = 0;
        for (int x = 1; x <= n; x++) {
            if (cnt[x] == 2) rep = x;        // seen twice
            if (cnt[x] == 0) miss = x;       // never seen
        }
        System.out.println(rep + " " + miss);
    }
}
