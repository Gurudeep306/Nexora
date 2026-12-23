import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int k = (int) in.nval;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
        HashMap<Integer, Integer> cnt = new HashMap<>();
        for (int i = 0; i < k; i++) cnt.merge(a[i], 1, Integer::sum);
        StringBuilder sb = new StringBuilder().append(cnt.size());
        for (int i = k; i < n; i++) {
            cnt.merge(a[i], 1, Integer::sum);              // the new day enters
            int left = cnt.get(a[i - k]) - 1;              // the old day leaves
            if (left == 0) cnt.remove(a[i - k]); else cnt.put(a[i - k], left);
            sb.append(' ').append(cnt.size());
        }
        System.out.println(sb);
    }
}
