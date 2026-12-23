import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        HashSet<Long> seen = new HashSet<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            if (seen.add(x)) {                          // true only the first time
                if (sb.length() > 0) sb.append(' ');
                sb.append(x);
            }
        }
        System.out.println(sb);
    }
}
