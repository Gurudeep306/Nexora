import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(in.readLine());
            int n = Integer.parseInt(st.nextToken());
            long k = Long.parseLong(st.nextToken());
            char from = 'A', via = 'B', to = 'C', tmp;
            while (true) {
                long half = 1L << (n - 1);
                if (k == half) break;                                  // the largest disk's move
                if (k < half) { tmp = via; via = to; to = tmp; }       // first block
                else { k -= half; tmp = from; from = via; via = tmp; } // last block
                n--;
            }
            sb.append(from).append(' ').append(to).append('\n');
        }
        System.out.print(sb);
    }
}
