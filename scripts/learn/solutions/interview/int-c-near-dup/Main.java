import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int k = (int) in.nval;
        HashMap<Integer, Integer> last = new HashMap<>(n * 2);  // value -> latest index
        boolean found = false;
        for (int j = 0; j < n; j++) {
            in.nextToken(); int x = (int) in.nval;
            Integer i = last.get(x);
            if (i != null && j - i <= k) found = true;
            last.put(x, j);
        }
        System.out.println(found ? "YES" : "NO");
    }
}
