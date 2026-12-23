import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int k = (int) in.nval;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
        int left = 0, zeros = 0, best = 0;
        for (int right = 0; right < n; right++) {
            if (a[right] == 0) zeros++;
            while (zeros > k) if (a[left++] == 0) zeros--;   // too many repairs: shrink
            best = Math.max(best, right - left + 1);
        }
        System.out.println(best);
    }
}
