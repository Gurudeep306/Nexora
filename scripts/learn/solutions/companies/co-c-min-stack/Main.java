import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        long[] mins = new long[q];                            // mins[i] = min of the bottom i+1 values
        int size = 0;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            if (op.equals("push")) {
                long x = Long.parseLong(st.nextToken());
                mins[size] = size == 0 ? x : Math.min(x, mins[size - 1]);
                size++;
            } else if (op.equals("pop")) size--;
            else sb.append(mins[size - 1]).append('\n');      // the minimum stored with the top
        }
        System.out.print(sb);
    }
}
