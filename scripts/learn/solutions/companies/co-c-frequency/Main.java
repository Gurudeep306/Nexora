import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        LinkedHashMap<Long, Integer> cnt = new LinkedHashMap<>();   // keeps insertion order
        for (int i = 0; i < n; i++) { in.nextToken(); cnt.merge((long) in.nval, 1, Integer::sum); }
        StringBuilder sb = new StringBuilder();
        for (Map.Entry<Long, Integer> e : cnt.entrySet()) sb.append(e.getKey()).append(' ').append(e.getValue()).append('\n');
        System.out.print(sb);
    }
}
