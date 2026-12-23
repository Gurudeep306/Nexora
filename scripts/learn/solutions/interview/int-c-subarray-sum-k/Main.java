import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); long k = (long) in.nval;
        HashMap<Long, Long> seen = new HashMap<>();
        seen.put(0L, 1L);                                  // the empty start
        long P = 0, cnt = 0;
        for (int i = 0; i < n; i++) {
            in.nextToken(); P += (long) in.nval;
            cnt += seen.getOrDefault(P - k, 0L);           // earlier totals that leave exactly k
            seen.merge(P, 1L, Long::sum);
        }
        System.out.println(cnt);
    }
}
